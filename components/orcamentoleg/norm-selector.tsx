'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BookOpen, Loader2, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export type NormOption = {
  id: string
  short: string
  title: string
}

type SearchResult = {
  normId: string
  normShort: string
  id: string
  artigo: string
  snippet: string
}

function getArticleHash(item: SearchResult) {
  const match = item.artigo.match(/Art\.\s*(\d+(?:-[A-Z])?)/i)
  const num = match ? match[1] : item.id.replace(/^(?:art|adct)-/i, '')
  const isAdct =
    item.normId === 'cf88' && (/ADCT/i.test(item.artigo) || /adct/i.test(item.id))
  return `art-${isAdct ? `ADCT-${num}` : num}`
}

export function NormSelector({
  norms,
  currentId,
}: {
  norms: NormOption[]
  currentId: string
}) {
  const current = norms.find((n) => n.id === currentId) ?? norms[0]
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<SearchResult[] | null>(null)
  const [total, setTotal] = useState(0)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults(null)
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`)
      const data = await res.json()
      setResults(data.results ?? [])
      setTotal(data.total ?? 0)
    } finally {
      setLoading(false)
    }
  }

  function clearSearch() {
    setQuery('')
    setResults(null)
    setTotal(0)
  }

  function handleResultClick(item: SearchResult) {
    const hash = getArticleHash(item)
    clearSearch()

    if (item.normId === currentId) {
      setTimeout(() => {
        const el =
          document.getElementById(hash) ?? document.getElementById(item.id)
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    }
  }

  return (
    <div className="border-b bg-muted/40">
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" />
            Normas:
          </span>
          {norms.map((norm) => {
            const active = norm.id === currentId
            return (
              <Link
                key={norm.id}
                href={`/?norma=${norm.id}`}
                onClick={clearSearch}
                className={cn(
                  'shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground hover:bg-accent',
                )}
              >
                {norm.short}
              </Link>
            )
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {current && (
            <p className="text-xs text-muted-foreground">
              Exibindo: <strong className="font-medium text-foreground">{current.title}</strong>
            </p>
          )}

          <form onSubmit={handleSearch} className="relative flex w-full items-center gap-1.5 sm:w-96">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar em TODAS as normas (ex: restos a pagar)..."
                className="h-8 w-full rounded-md border bg-background pl-8 pr-7 text-xs outline-none focus:ring-2 focus:ring-primary/30"
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Limpar busca global"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Buscar'}
            </button>
          </form>
        </div>

        {results !== null && (
          <div className="max-h-96 overflow-y-auto rounded-lg border bg-background p-3 shadow-sm">
            <div className="mb-2 flex items-center justify-between border-b pb-2">
              <span className="text-xs font-medium text-foreground">
                {total === 0
                  ? 'Nenhum resultado encontrado nas normas carregadas.'
                  : `${total} resultado(s) encontrado(s)${total > 50 ? ' (mostrando os 50 primeiros)' : ''}`}
              </span>
              <button
                type="button"
                onClick={clearSearch}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Fechar
              </button>
            </div>

            {results.length > 0 && (
              <ul className="divide-y">
                {results.map((item, idx) => {
                  const hash = getArticleHash(item)
                  return (
                    <li key={`${item.normId}-${item.id}-${idx}`} className="py-2 first:pt-0 last:pb-0">
                      <Link
                        href={`/?norma=${item.normId}#${hash}`}
                        onClick={() => handleResultClick(item)}
                        className="block rounded-md p-1.5 transition-colors hover:bg-accent"
                      >
                        <div className="mb-1 flex items-center gap-2">
                          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                            {item.normShort}
                          </span>
                          <span className="text-xs font-semibold text-foreground">{item.artigo}</span>
                        </div>
                        <p className="line-clamp-2 text-xs text-muted-foreground">{item.snippet}</p>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
