export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export type Range = [start: number, end: number]

/**
 * Finds every occurrence of the normalized terms inside `text`, returning
 * ranges in the original (accented) string. Normalization is done char by
 * char so the indices can be mapped back.
 */
export function findTermRanges(text: string, terms: string[]): Range[] {
  if (terms.length === 0) return []

  let norm = ''
  const map: number[] = []
  for (let i = 0; i < text.length; i++) {
    const n = normalize(text[i])
    for (let j = 0; j < n.length; j++) {
      norm += n[j]
      map.push(i)
    }
  }

  const ranges: Range[] = []
  for (const term of terms) {
    if (!term) continue
    let from = 0
    while (true) {
      const idx = norm.indexOf(term, from)
      if (idx === -1) break
      if (isWordChar(norm[idx - 1])) {
        from = idx + 1
        continue
      }
      ranges.push([map[idx], map[idx + term.length - 1] + 1])
      from = idx + term.length
    }
  }

  ranges.sort((a, b) => a[0] - b[0])
  const merged: Range[] = []
  for (const r of ranges) {
    const last = merged[merged.length - 1]
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else merged.push([r[0], r[1]])
  }
  return merged
}

export type ParsedQuery =
  | { type: 'empty' }
  | { type: 'number'; key: string }
  | { type: 'text'; terms: string[] }

export function parseQuery(query: string): ParsedQuery {
  const n = normalize(query).trim()
  if (!n) return { type: 'empty' }

  const numberMatch = n.match(
    /^(?:art(?:igo)?s?\.?\s*)?(\d{1,3})\s*[º°o]?\s*(?:-?\s*([a-z]))?\s*\.?$/,
  )
  if (numberMatch) {
    const suffix = numberMatch[2] ? `-${numberMatch[2].toUpperCase()}` : ''
    return { type: 'number', key: `${numberMatch[1]}${suffix}` }
  }

  // Extrai expressões exatas entre aspas ("..." ou “…”)
  const phrases: string[] = []
  const remainder = n.replace(/["“]([^"”]+)["”]/g, (_, phrase: string) => {
    const clean = phrase.replace(/\s+/g, ' ').trim()
    if (clean.length >= 2) phrases.push(clean)
    return ' '
  })

  const words = remainder.split(/[^a-z0-9-]+/).filter((t) => t.length >= 2)
  const meaningful = words.filter((t) => !STOPWORDS.has(t))
  const wordTerms = meaningful.length > 0 ? meaningful : words

  const terms = [...phrases, ...wordTerms]
  if (terms.length === 0) return { type: 'empty' }
  return { type: 'text', terms }
}

const STOPWORDS = new Set([
  'a', 'o', 'as', 'os', 'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'no', 'na', 'nos', 'nas',
  'um', 'uma', 'por', 'para', 'pelo', 'pela', 'ao', 'aos', 'com', 'que', 'se', 'ou',
])

function isWordChar(ch: string | undefined) {
  return !!ch && /[a-z0-9]/.test(ch)
}

/** True when `term` appears at the start of a word inside already-normalized text. */
export function containsWordPrefix(normalizedText: string, term: string): boolean {
  let from = 0
  while (true) {
    const idx = normalizedText.indexOf(term, from)
    if (idx === -1) return false
    if (!isWordChar(normalizedText[idx - 1])) return true
    from = idx + 1
  }
}
