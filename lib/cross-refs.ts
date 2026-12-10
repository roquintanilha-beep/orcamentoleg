import { NORMS, type NormDef } from '@/lib/norms/registry'

export type Segment =
  | { type: 'text'; text: string }
  /** Citação de artigo. `norm` é o id da norma de destino. */
  | { type: 'ref'; text: string; key: string; norm: string }
  /** Menção a uma norma inteira, sem artigo ("LC 101/2000"). */
  | { type: 'mention'; text: string; norm: string }

const NUM = String.raw`\d+(?:-[A-Z])?(?:\s?[º°])?`
const CITATION = new RegExp(
  String.raw`\b(arts?\.)\s+(${NUM}(?:\s*(?:,|,?\s+e|\s+a|\s+ou)\s+${NUM})*)`,
  'g',
)
const NUM_TOKEN = new RegExp(NUM, 'g')
const PREP = String.raw`\b(?:da|do|dos|das|na|no|nas|nos)\s+`
const GENERIC_EXTERNAL = new RegExp(
  PREP +
    String.raw`(?:Constituição|Lei|Decreto|Regimento|Medida Provisória|Emenda Constitucional|ADCT|Ato das Disposições|Código|Resolução|Portaria)`,
)
const CHAIN_GAP = /^\s*(?:,|e|ou|,\s*e)\s*$/

const QUALIFIERS: { norm: string; re: RegExp }[] = NORMS.map((n) => ({
  norm: n.id,
  re: new RegExp(PREP + String.raw`(?:${n.qualifiers.join('|')})`),
}))

const MENTION_NORMS: NormDef[] = NORMS.filter((n) => n.mentions?.length)
const MENTION = new RegExp(
  MENTION_NORMS.map((n) => String.raw`(${n.mentions!.join('|')})`).join('|'),
  'g',
)

const ownPatternCache = new Map<string, RegExp>()
function ownPattern(norm: NormDef | undefined): RegExp {
  const self = norm?.selfName ?? 'Resolução'
  let re = ownPatternCache.get(self)
  if (!re) {
    re = new RegExp(String.raw`\bdest[ae]\s+${self}\b`)
    ownPatternCache.set(self, re)
  }
  return re
}

/**
 * Olha adiante do fim de uma citação para decidir a norma de destino
 * ("art. 166 da Constituição" → cf88). Uma cadeia direta ("arts. 70 a 72 e
 * art. 166 ... da Constituição") herda o qualificador que vem depois dela.
 * Retorna o id da norma, `own` ou `unknown` (norma externa não catalogada).
 */
function resolveTarget(rest: string, ownNorm: NormDef | undefined): string | 'own' | 'unknown' {
  let window = rest.slice(0, 110)
  const stop = window.search(/[;\n]/)
  if (stop >= 0) window = window.slice(0, stop)

  const nextArt = window.search(/\barts?\./)
  if (nextArt >= 0 && !CHAIN_GAP.test(window.slice(0, nextArt))) {
    window = window.slice(0, nextArt)
  }

  const ownIdx = window.search(ownPattern(ownNorm))
  let best: { idx: number; target: string } | null = null
  for (const q of QUALIFIERS) {
    const idx = window.search(q.re)
    if (idx >= 0 && (!best || idx < best.idx)) best = { idx, target: q.norm }
  }
  const generic = window.search(GENERIC_EXTERNAL)
  if (generic >= 0 && (!best || generic < best.idx)) best = { idx: generic, target: 'unknown' }

  if (!best) return 'own'
  if (ownIdx >= 0 && ownIdx < best.idx) return 'own'
  if (best.target === ownNorm?.id) return 'own'
  return best.target
}

function toKey(token: string): string {
  return token.replace(/\s?[º°]/, '').trim()
}

type ParseOptions = {
  ownNorm: string
  /** Artigos existentes na norma atual (valida citações internas). */
  ownKeys: Set<string>
}

export function parseCrossRefs(text: string, { ownNorm, ownKeys }: ParseOptions): Segment[] {
  const own = NORMS.find((n) => n.id === ownNorm)
  const segments: Segment[] = []
  let cursor = 0

  const pushText = (value: string) => {
    if (!value) return
    const last = segments[segments.length - 1]
    if (last && last.type === 'text') last.text += value
    else segments.push({ type: 'text', text: value })
  }

  for (const match of text.matchAll(CITATION)) {
    const start = match.index ?? 0
    const end = start + match[0].length
    const target = resolveTarget(text.slice(end), own)
    if (target === 'unknown') continue
    const norm = target === 'own' ? ownNorm : target

    pushText(text.slice(cursor, start))
    pushText(match[1] + text.slice(start + match[1].length, start + match[0].indexOf(match[2])))

    const numbers = match[2]
    const numbersStart = start + match[0].indexOf(numbers)
    let local = 0
    for (const tok of numbers.matchAll(NUM_TOKEN)) {
      const tStart = tok.index ?? 0
      pushText(numbers.slice(local, tStart))
      const key = toKey(tok[0])
      if (norm !== ownNorm || ownKeys?.has(key)) segments.push({ type: 'ref', text: tok[0], key, norm })
      else pushText(tok[0])
      local = tStart + tok[0].length
    }
    pushText(numbers.slice(local))
    cursor = numbersStart + numbers.length
  }
  pushText(text.slice(cursor))

  return segments.flatMap((seg) => (seg.type === 'text' ? splitMentions(seg.text, ownNorm) : [seg]))
}

function splitMentions(text: string, ownNorm: string): Segment[] {
  const out: Segment[] = []
  let cursor = 0
  for (const m of text.matchAll(MENTION)) {
    const groupIdx = m.slice(1).findIndex((g) => g !== undefined)
    const norm = MENTION_NORMS[groupIdx]?.id
    if (!norm || norm === ownNorm) continue
    const start = m.index ?? 0
    if (start > cursor) out.push({ type: 'text', text: text.slice(cursor, start) })
    out.push({ type: 'mention', text: m[0], norm })
    cursor = start + m[0].length
  }
  if (cursor < text.length) out.push({ type: 'text', text: text.slice(cursor) })
  return out
}

/** Artigos da própria norma citados no texto (para "Citado por"). */
export function collectRefKeys(text: string, opts: ParseOptions): string[] {
  const keys = new Set<string>()
  for (const seg of parseCrossRefs(text, opts)) {
    if (seg.type === 'ref' && seg.norm === opts.ownNorm) keys.add(seg.key)
  }
  return [...keys]
}
