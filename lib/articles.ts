import { collectRefKeys } from '@/lib/cross-refs'
import type { NormDef } from '@/lib/norms/registry'
import { normalize } from '@/lib/text'
import { THEMES_BY_NORM, type ThemeDef } from '@/lib/themes'

export type Heading = { label: string; title: string }

export type Article = {
  id: string
  key: string
  label: string
  text: string
  previous: string[]
  title: Heading | null
  chapter: Heading | null
  section: Heading | null
  subsection: Heading | null
  search: string
  refs: string[]
  citedBy: string[]
}

export type Chapter = Heading & {
  level: 'title' | 'chapter'
  firstKey: string
  count: number
}

export type NormTheme = Pick<ThemeDef, 'id' | 'title' | 'description'> & { keys: string[] }

export type NormData = {
  normId: string
  articles: Article[]
  chapters: Chapter[]
  themes: NormTheme[]
}

export type RawArticle = { id: string; artigo: string; texto: string }

/** Cabeçalhos que precedem o art. 1º e não constam do JSON de origem. */
const INITIAL_HEADINGS: Record<string, { title?: Heading; chapter?: Heading }> = {
  res1: { chapter: { label: 'CAPÍTULO I', title: 'DISPOSIÇÃO PRELIMINAR' } },
  cf88: { title: { label: 'TÍTULO I', title: 'DOS PRINCÍPIOS FUNDAMENTAIS' } },
  lrf: { chapter: { label: 'CAPÍTULO I', title: 'DISPOSIÇÕES PRELIMINARES' } },
  l4320: { title: { label: 'DISPOSIÇÃO PRELIMINAR', title: 'Normas Gerais de Direito Financeiro' } },
}
const INITIAL_HEADINGS: Record<string, { title?: Heading; chapter?: Heading }> = {
  res1: { chapter: { label: 'CAPÍTULO I', title: 'DISPOSIÇÃO PRELIMINAR' } },
  cf88: { title: { label: 'TÍTULO I', title: 'DOS PRINCÍPIOS FUNDAMENTAIS' } },
  lrf: { chapter: { label: 'CAPÍTULO I', title: 'DISPOSIÇÕES PRELIMINARES' } },
  l4320: { title: { label: 'DISPOSIÇÃO PRELIMINAR', title: 'Normas Gerais de Direito Financeiro' } },
  'ldo-2026': { chapter: { label: 'CAPÍTULO I', title: 'DISPOSIÇÕES PRELIMINARES' } },
}
const HEADING_START = /\n\n(?=(?:TÍTULO|CAPÍTULO|SEÇÃO|SUBSEÇÃO)\s+[IVXLC]+\b)/
const HEADING_LABEL = /^(TÍTULO|CAPÍTULO|SEÇÃO|SUBSEÇÃO)\s+[IVXLC]+$/

function splitBody(text: string): { body: string; headings: Heading[] } {
  const idx = text.search(HEADING_START)
  if (idx === -1) return { body: text.trim(), headings: [] }

  const lines = text
    .slice(idx)
    .split(/\n\n+/)
    .map((l) => l.trim())
    .filter(Boolean)

  const headings: Heading[] = []
  for (let i = 0; i < lines.length; i++) {
    if (HEADING_LABEL.test(lines[i])) {
      const next = lines[i + 1]
      const hasTitle = next && !HEADING_LABEL.test(next)
      headings.push({ label: lines[i], title: hasTitle ? next : '' })
      if (hasTitle) i++
    }
  }
  return { body: text.slice(0, idx).trim(), headings }
}

function articleKey(artigo: string, id: string, used: Set<string>, isCf88: boolean): string {
  const match = artigo.match(/Art\.\s*(\d+(?:-[A-Z])?)/)
  let key = match ? match[1] : id.replace(/^adct-/i, '')
  if (isCf88 && (/ADCT/i.test(artigo) || /adct/i.test(id))) key = `ADCT-${key}`
  if (used.has(key)) key = id
  used.add(key)
  return key
}

function buildArticles(norm: NormDef, raw: RawArticle[]): Article[] {
  const grouped = new Map<string, RawArticle[]>()
  for (const item of raw) {
    const list = grouped.get(item.id)
    if (list) list.push(item)
    else grouped.set(item.id, [item])
  }

  const isCf88 = norm.id === 'cf88'
  let title: Heading | null = INITIAL_HEADINGS[norm.id]?.title ?? null
  let chapter: Heading | null = INITIAL_HEADINGS[norm.id]?.chapter ?? null
  let section: Heading | null = null
  let subsection: Heading | null = null
  const used = new Set<string>()

  const articles: Omit<Article, 'refs' | 'citedBy'>[] = []

  for (const [id, versions] of grouped) {
    const parsed = versions.map((v) => splitBody(v.texto))
    const current = parsed[parsed.length - 1]
    const key = articleKey(versions[0].artigo, id, used, isCf88)
    const rawLabel = versions[0].artigo.replace(/\.$/, '').trim()
    const label = isCf88 ? rawLabel : rawLabel.replace(/^ADCT\s+/i, '')

    if (isCf88 && key.startsWith('ADCT-')) {
      title = { label: 'ADCT', title: 'ATO DAS DISPOSIÇÕES CONSTITUCIONAIS TRANSITÓRIAS' }
      chapter = null
      section = null
      subsection = null
    }

    articles.push({
      id,
      key,
      label,
      text: current.body,
      previous: parsed.slice(0, -1).map((p) => p.body),
      title,
      chapter,
      section,
      subsection,
      search: normalize(parsed.map((p) => p.body).join('\n')),
    })

  let title: Heading | null = INITIAL_HEADINGS[norm.id]?.title ?? null
  let chapter: Heading | null = INITIAL_HEADINGS[norm.id]?.chapter ?? null
  let section: Heading | null = null
  let subsection: Heading | null = null
  const used = new Set<string>()

  const articles: Omit<Article, 'refs' | 'citedBy'>[] = []

  for (const [id, versions] of grouped) {
    const parsed = versions.map((v) => splitBody(v.texto))
    const current = parsed[parsed.length - 1]
    const key = articleKey(versions[0].artigo, id, used)

    if (key.startsWith('ADCT-')) {
      title = { label: 'ADCT', title: 'ATO DAS DISPOSIÇÕES CONSTITUCIONAIS TRANSITÓRIAS' }
      chapter = null
      section = null
      subsection = null
    }

    articles.push({
      id,
      key,
      label: versions[0].artigo.replace(/\.$/, '').trim(),
      text: current.body,
      previous: parsed.slice(0, -1).map((p) => p.body),
      title,
      chapter,
      section,
      subsection,
      search: normalize(parsed.map((p) => p.body).join('\n')),
    })

    for (const h of current.headings) {
      if (h.label.startsWith('TÍTULO')) {
        title = h
        chapter = null
        section = null
        subsection = null
      } else if (h.label.startsWith('CAPÍTULO')) {
        chapter = h
        section = null
        subsection = null
      } else if (h.label.startsWith('SEÇÃO')) {
        section = h
        subsection = null
      } else {
        subsection = h
      }
    }
  }

  const ownKeys = new Set(articles.map((a) => a.key))
  const withRefs = articles.map((a) => ({
    ...a,
    refs: collectRefKeys([a.text, ...a.previous].join('\n'), { ownNorm: norm.id, ownKeys }).filter(
      (k) => k !== a.key,
    ),
    citedBy: [] as string[],
  }))

  const byKey = new Map(withRefs.map((a) => [a.key, a]))
  for (const a of withRefs) {
    for (const ref of a.refs) byKey.get(ref)?.citedBy.push(a.key)
  }
  return withRefs
}

function buildChapters(articles: Article[]): Chapter[] {
  const items: Chapter[] = []
  let lastTitleKey = ''
  let lastChapterKey = ''

  for (const a of articles) {
    if (a.title) {
      const tKey = `${a.title.label}|${a.title.title}`
      if (tKey !== lastTitleKey) {
        items.push({ ...a.title, level: 'title', firstKey: a.key, count: 1 })
        lastTitleKey = tKey
        lastChapterKey = ''
      }
    }

    if (a.chapter) {
      const cKey = `${lastTitleKey}|${a.chapter.label}|${a.chapter.title}`
      if (cKey !== lastChapterKey) {
        items.push({ ...a.chapter, level: 'chapter', firstKey: a.key, count: 1 })
        lastChapterKey = cKey
      }
    }
  }
  return items
}

function keyOrder(key: string): number {
  const [num, suffix] = key.split('-')
  return Number(num) + (suffix ? (suffix.charCodeAt(0) - 64) / 100 : 0)
}

function buildThemes(normId: string, articles: Article[]): NormTheme[] {
  const defs = THEMES_BY_NORM[normId] ?? []
  return defs.map((theme) => {
    const keys = articles
      .filter((a) => {
        const pos = keyOrder(a.key)
        const inRange = theme.ranges.some(([from, to]) => pos >= keyOrder(from) && pos <= keyOrder(to))
        return inRange || (theme.keywords ?? []).some((k) => a.search.includes(normalize(k)))
      })
      .map((a) => a.key)
    return { id: theme.id, title: theme.title, description: theme.description, keys }
  })
}

export function buildNormData(norm: NormDef, raw: RawArticle[]): NormData {
  const articles = buildArticles(norm, raw)
  return {
    normId: norm.id,
    articles,
    chapters: buildChapters(articles),
    themes: buildThemes(norm.id, articles),
  }
}
export type ResolutionData = NormData & { themeIndex: Record<string, string[]> }
