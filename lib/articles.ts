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
  chapter: Heading | null
  section: Heading | null
  subsection: Heading | null
  search: string
  refs: string[]
  citedBy: string[]
}

export type Chapter = Heading & { firstKey: string; count: number }

export type NormTheme = Pick<ThemeDef, 'id' | 'title' | 'description'> & { keys: string[] }

export type NormData = {
  normId: string
  articles: Article[]
  chapters: Chapter[]
  themes: NormTheme[]
}

export type RawArticle = { id: string; artigo: string; texto: string }

/** Cabeçalho que precede o art. 1º e não consta do JSON de origem. */
const INITIAL_HEADINGS: Record<string, Heading> = {
  res1: { label: 'CAPÍTULO I', title: 'DISPOSIÇÃO PRELIMINAR' },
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

function articleKey(artigo: string, id: string, used: Set<string>): string {
  const match = artigo.match(/Art\.\s*(\d+(?:-[A-Z])?)/)
  let key = match ? match[1] : id
  if (/ADCT/i.test(artigo) || /adct/i.test(id)) key = `ADCT-${key}`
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

  let chapter: Heading | null = INITIAL_HEADINGS[norm.id] ?? null
  let section: Heading | null = null
  let subsection: Heading | null = null
  const used = new Set<string>()

  const articles: Omit<Article, 'refs' | 'citedBy'>[] = []

  for (const [id, versions] of grouped) {
    const parsed = versions.map((v) => splitBody(v.texto))
    const current = parsed[parsed.length - 1]

    articles.push({
      id,
      key: articleKey(versions[0].artigo, id, used),
      label: versions[0].artigo.replace(/\.$/, '').trim(),
      text: current.body,
      previous: parsed.slice(0, -1).map((p) => p.body),
      chapter,
      section,
      subsection,
      search: normalize(parsed.map((p) => p.body).join('\n')),
    })

    for (const h of current.headings) {
      if (h.label.startsWith('CAPÍTULO') || h.label.startsWith('TÍTULO')) {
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
  const chapters: Chapter[] = []
  for (const a of articles) {
    const last = chapters[chapters.length - 1]
    if (a.chapter && (!last || last.label !== a.chapter.label || last.title !== a.chapter.title)) {
      chapters.push({ ...a.chapter, firstKey: a.key, count: 1 })
    } else if (last) {
      last.count++
    }
  }
  return chapters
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
