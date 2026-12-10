'use client'

import { ArrowRight } from 'lucide-react'
import type { NormTheme } from '@/lib/articles'

function summarizeKeys(keys: string[]) {
  if (keys.length === 0) return '—'
  const shown = keys.slice(0, 6).join(', ')
  return keys.length > 6 ? `arts. ${shown}…` : `arts. ${shown}`
}

export function ThemeIndex({
  themes = [],
  themeIndex,
  onSelect,
}: {
  themes?: NormTheme[]
  themeIndex: Record<string, string[]>
  onSelect: (id: string) => void
}) {
  const sorted = [...themes].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))

  return (
    <section aria-labelledby="indice-titulo" className="flex flex-col gap-6">
      <div>
        <h2 id="indice-titulo" className="font-serif text-2xl font-semibold text-balance">
          Índice Remissivo
        </h2>
        <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted-foreground">
          Assuntos principais desta norma em ordem alfabética. Selecione um tema para filtrar os
          artigos correspondentes.
        </p>
      </div>

      {sorted.length === 0 ? (
        <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
          Esta norma ainda não possui temas cadastrados no índice remissivo. Use a busca acima ou o
          sumário lateral para navegar pelos artigos.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {sorted.map((theme) => {
            const keys = themeIndex[theme.id] ?? theme.keys ?? []
            return (
              <li key={theme.id}>
                <button
                  type="button"
                  onClick={() => onSelect(theme.id)}
                  className="group flex h-full w-full flex-col gap-2 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-serif text-lg font-semibold text-foreground">{theme.title}</span>
                    <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground tabular-nums">
                      {keys.length} {keys.length === 1 ? 'artigo' : 'artigos'}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{theme.description}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
                    <span className="truncate">{summarizeKeys(keys)}</span>
                    <ArrowRight
                      className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
