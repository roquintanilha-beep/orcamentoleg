'use client'

import { SearchX, X } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { Fragment, Suspense, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import type { Article, NormTheme, ResolutionData } from '@/lib/articles'
import { containsWordPrefix, parseQuery } from '@/lib/text'
import { cn } from '@/lib/utils'
import { ArticleCard } from './article-card'
import { ChapterNav, toTitleCase } from './chapter-nav'
import { ReaderContext } from './reader-context'
import { ReferenceDrawer } from './reference-drawer'
import { SiteHeader } from './site-header'
import { ThemeIndex } from './theme-index'

type Tab = 'artigos' | 'indice'

function DestaqueSync({ onChange }: { onChange: (value: string) => void }) {
  const searchParams = useSearchParams()
  const destaque = searchParams.get('destaque') ?? ''

  useEffect(() => {
    onChange(destaque)
  }, [destaque, onChange])

  return null
}

export function OrcaMaisApp({ data }: { data: ResolutionData }) {
  const { articles, chapters, themeIndex, themes = [] } = data
  const [query, setQuery] = useState('')
  const [destaque, setDestaque] = useState('')
  const [tab, setTab] = useState<Tab>('artigos')
  const [themeId, setThemeId] = useState<string | null>(null)
  const [stack, setStack] = useState<string[]>([])
  const [flashKey, setFlashKey] = useState<string | null>(null)
  const deferredQuery = useDeferredValue(query)

  const articlesByKey = useMemo(() => new Map(articles.map((a) => [a.key, a])), [articles])
  const validKeys = useMemo(() => new Set(articles.map((a) => a.key)), [articles])
  const parsed = useMemo(() => parseQuery(deferredQuery), [deferredQuery])
  const parsedDestaque = useMemo(() => parseQuery(destaque), [destaque])

  const terms = useMemo(() => {
    if (parsed.type === 'text') return parsed.terms
    if (parsedDestaque.type === 'text') return parsedDestaque.terms
    return []
  }, [parsed, parsedDestaque])

  const { primary, related } = useMemo(() => {
    let pool: Article[] = articles
    if (themeId) {
      const keys = new Set(themeIndex[themeId] ?? [])
      pool = pool.filter((a) => keys.has(a.key))
    }
    if (parsed.type === 'number') {
      const exact = pool.filter((a) => a.key === parsed.key)
      const citing = articles.filter((a) => a.refs.includes(parsed.key))
      return { primary: exact, related: citing }
    }
    if (parsed.type === 'text') {
      return {
        primary: pool.filter((a) => parsed.terms.every((t) => containsWordPrefix(a.search, t))),
        related: [],
      }
    }
    return { primary: pool, related: [] }
  }, [articles, themeId, themeIndex, parsed])

  const openRef = useCallback((key: string) => setStack([key]), [])
  const pushRef = useCallback((key: string) => setStack((s) => (s[s.length - 1] === key ? s : [...s, key])), [])

  const activeRef = stack[0] ?? null
  const ctx = useMemo(() => ({ validKeys, terms, activeRef, openRef }), [validKeys, terms, activeRef, openRef])

  const reveal = useCallback((key: string) => {
    setStack([])
    setQuery('')
    setThemeId(null)
    setTab('artigos')
    setTimeout(() => {
      document.getElementById(`art-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setFlashKey(key)
      setTimeout(() => setFlashKey(null), 1800)
    }, 80)
  }, [])

  function handleQueryChange(value: string) {
    setQuery(value)
    if (value && tab !== 'artigos') setTab('artigos')
  }

  function selectTheme(id: string | null) {
    setThemeId(id)
    setTab('artigos')
    window.scrollTo({ top: 0 })
  }

  const theme = themes.find((t) => t.id === themeId)
  const showStructure = parsed.type === 'empty' && !themeId

  return (
    <ReaderContext.Provider value={ctx}>
      <Suspense fallback={null}>
        <DestaqueSync onChange={setDestaque} />
      </Suspense>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="min-h-dvh gap-0">
        <SiteHeader query={query} onQueryChange={handleQueryChange} />

        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10">
          <aside className="hidden lg:block">
            <div className="sticky top-36 max-h-[calc(100dvh-10rem)] overflow-y-auto pr-2 pb-6">
              <ChapterNav chapters={chapters} onSelect={reveal} />
            </div>
          </aside>

          <main className="min-w-0">
            <TabsContent value="artigos" className="flex flex-col gap-5">
              <ThemeChips themes={themes} activeId={themeId} onSelect={selectTheme} />

              <StatusLine
                count={primary.length}
                parsed={parsed}
                query={deferredQuery}
                themeTitle={theme?.title}
                onClearTheme={() => setThemeId(null)}
                total={articles.length}
              />

              {primary.length === 0 && related.length === 0 ? (
                <EmptyState onReset={() => { setQuery(''); setThemeId(null) }} />
              ) : (
                <div className="flex flex-col gap-4">
                  {primary.map((a, i) => (
                    <Fragment key={a.key}>
                      {showStructure && <StructureHeading article={a} previous={primary[i - 1]} />}
                      <ArticleCard article={a} flash={flashKey === a.key} />
                    </Fragment>
                  ))}
                  {related.length > 0 && (
                    <>
                      <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Artigos que citam o art. {parsed.type === 'number' ? parsed.key : ''} ({related.length})
                      </h2>
                      {related.map((a) => (
                        <ArticleCard key={`rel-${a.key}`} article={a} />
                      ))}
                    </>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="indice">
              <ThemeIndex themes={themes} themeIndex={themeIndex} onSelect={selectTheme} />
            </TabsContent>
          </main>
        </div>

        <footer className="border-t py-6 text-center text-xs text-muted-foreground">
          OrçamentoLeg · Legislação orçamentária para consulta. Confira sempre a publicação oficial.
        </footer>
      </Tabs>

      <ReferenceDrawer
        stack={stack}
        articlesByKey={articlesByKey}
        onPush={pushRef}
        onBack={() => setStack((s) => s.slice(0, -1))}
        onClose={() => setStack([])}
        onReveal={reveal}
      />
    </ReaderContext.Provider>
  )
}

function ThemeChips({
  themes,
  activeId,
  onSelect,
}: {
  themes: NormTheme[]
  activeId: string | null
  onSelect: (id: string | null) => void
}) {
  if (themes.length === 0) return null

  const chip = (active: boolean) =>
    cn(
      'shrink-0 rounded-full border px-3 py-1 text-sm transition-colors',
      active
        ? 'border-primary bg-primary text-primary-foreground'
        : 'bg-card text-foreground/80 hover:border-primary/40 hover:text-primary',
    )
  return (
    <div
      role="group"
      aria-label="Filtrar por tema"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
    >
      <button type="button" aria-pressed={!activeId} className={chip(!activeId)} onClick={() => onSelect(null)}>
        Todos
      </button>
      {themes.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={activeId === t.id}
          className={chip(activeId === t.id)}
          onClick={() => onSelect(activeId === t.id ? null : t.id)}
        >
          {t.title}
        </button>
      ))}
    </div>
  )
}

function StatusLine({
  count,
  total,
  parsed,
  query,
  themeTitle,
  onClearTheme,
}: {
  count: number
  total: number
  parsed: ReturnType<typeof parseQuery>
  query: string
  themeTitle?: string
  onClearTheme: () => void
}) {
  const noun = count === 1 ? 'artigo' : 'artigos'
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
      <span>
        {parsed.type === 'empty' && !themeTitle && `${total} artigos · leitura integral`}
        {parsed.type === 'empty' && themeTitle && `${count} ${noun}`}
        {parsed.type === 'number' && (count ? `Art. ${parsed.key}` : `Art. ${parsed.key} não encontrado`)}
        {parsed.type === 'text' && (
          <>
            {count} {noun} com <span className="font-medium text-foreground">“{query.trim()}”</span>
          </>
        )}
      </span>
      {themeTitle && (
        <button
          type="button"
          onClick={onClearTheme}
          className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground hover:opacity-80"
        >
          Tema: {themeTitle}
          <X className="size-3" aria-hidden="true" />
          <span className="sr-only">Remover filtro</span>
        </button>
      )}
    </div>
  )
}

function StructureHeading({ article, previous }: { article: Article; previous?: Article }) {
  const newChapter = article.chapter && article.chapter.label !== previous?.chapter?.label
  const newSection = article.section && article.section.label !== previous?.section?.label
  const newSub = article.subsection && article.subsection.label !== previous?.subsection?.label
  if (!newChapter && !newSection && !newSub) return null

  return (
    <div className={cn('flex flex-col gap-1 text-center', newChapter ? 'mt-8 first:mt-0' : 'mt-3')}>
      {newChapter && article.chapter && (
        <>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{article.chapter.label}</p>
          <h2 className="font-serif text-xl font-semibold text-balance">{toTitleCase(article.chapter.title)}</h2>
        </>
      )}
      {(newChapter || newSection) && article.section && (
        <p className="font-serif text-base text-foreground/80">
          <span className="text-muted-foreground">{article.section.label} — </span>
          {article.section.title}
        </p>
      )}
      {newSub && article.subsection && (
        <p className="font-serif text-sm italic text-muted-foreground">
          {article.subsection.label} — {article.subsection.title}
        </p>
      )}
    </div>
  )
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center">
      <SearchX className="size-8 text-muted-foreground" aria-hidden="true" />
      <p className="font-medium">Nenhum artigo encontrado</p>
      <p className="max-w-sm text-sm text-muted-foreground">
        Tente outro termo, busque pelo número (ex: “art. 45”) ou remova o filtro de tema.
      </p>
      <button type="button" onClick={onReset} className="text-sm font-medium text-primary underline underline-offset-4">
        Limpar busca e filtros
      </button>
    </div>
  )
}
