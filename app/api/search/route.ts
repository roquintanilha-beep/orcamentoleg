import fs from 'node:fs'
import path from 'node:path'
import { NextRequest, NextResponse } from 'next/server'
import { NORMS } from '@/lib/norms/registry'
import { normalize } from '@/lib/text'

type RawArticle = { id: string; artigo: string; texto: string }

type IndexedArticle = {
  normId: string
  normShort: string
  id: string
  artigo: string
  texto: string
  search: string
}

let cachedIndex: IndexedArticle[] | null = null

function getIndex(): IndexedArticle[] {
  if (cachedIndex) return cachedIndex

  const dataDir = path.join(process.cwd(), 'data')
  const items: IndexedArticle[] = []

  for (const norm of NORMS) {
    const filePath = path.join(dataDir, norm.file)
    if (!fs.existsSync(filePath)) continue

    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as RawArticle[]
    for (const art of raw) {
      items.push({
        normId: norm.id,
        normShort: norm.short,
        id: art.id,
        artigo: art.artigo,
        texto: art.texto,
        search: normalize(`${art.artigo} ${art.texto}`),
      })
    }
  }

  cachedIndex = items
  return items
}

function makeSnippet(texto: string, rawTerms: string[]): string {
  const clean = texto.replace(/\s+/g, ' ').trim()
  const normText = normalize(clean)
  const firstTerm = rawTerms[0] ? normalize(rawTerms[0]) : ''
  const idx = firstTerm ? normText.indexOf(firstTerm) : -1

  if (idx === -1 || clean.length <= 220) {
    return clean.length > 220 ? `${clean.slice(0, 220)}…` : clean
  }

  const start = Math.max(0, idx - 60)
  const end = Math.min(clean.length, start + 220)
  return `${start > 0 ? '…' : ''}${clean.slice(start, end)}${end < clean.length ? '…' : ''}`
}

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get('q') ?? '').trim()
  if (q.length < 2) {
    return NextResponse.json({ total: 0, results: [] })
  }

  const rawTerms = q.split(/\s+/).filter(Boolean)
  const terms = rawTerms.map(normalize).filter(Boolean)

  const matches = getIndex().filter((item) =>
    terms.every((t) => item.search.includes(t)),
  )

  const results = matches.slice(0, 50).map((m) => ({
    normId: m.normId,
    normShort: m.normShort,
    id: m.id,
    artigo: m.artigo,
    snippet: makeSnippet(m.texto, rawTerms),
  }))

  return NextResponse.json({
    total: matches.length,
    results,
  })
}
