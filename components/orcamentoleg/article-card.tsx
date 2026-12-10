'use client'

import { ChevronRight, History } from 'lucide-react'
import type { Article } from '@/lib/articles'
import { cn } from '@/lib/utils'
import { ArticleBody } from './article-body'
import { CopyButton } from './copy-button'
import { useReader } from './reader-context'

export function articleBreadcrumb(article: Article) {
  return [article.chapter?.label, article.section?.title, article.subsection?.title]
    .filter(Boolean)
    .join(' · ')
}

export function CitedBy({ keys }: { keys: string[] }) {
  const { openRef } = useReader()
  if (keys.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      <span className="mr-1 font-medium">Citado por:</span>
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => openRef(k)}
          className="rounded-full border bg-background px-2 py-0.5 font-medium text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
        >
          art. {k}
        </button>
      ))}
    </div>
  )
}

export function PreviousVersions({ versions }: { versions: string[] }) {
  if (versions.length === 0) return null
  return (
    <details className="group rounded-lg border border-dashed bg-muted/40">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground">
        <History className="size-3.5" aria-hidden="true" />
        Redações anteriores ({versions.length})
        <ChevronRight className="ml-auto size-3.5 transition-transform group-open:rotate-90" aria-hidden="true" />
      </summary>
      <div className="flex flex-col gap-4 border-t border-dashed px-3 py-3">
        {versions.map((v, i) => (
          <ArticleBody key={i} text={v} className="text-[0.95rem] opacity-75" />
        ))}
      </div>
    </details>
  )
}

export function ArticleCard({ article, flash }: { article: Article; flash?: boolean }) {
  return (
    <article
      id={`art-${article.key}`}
      aria-labelledby={`art-${article.key}-title`}
      className={cn(
        'scroll-mt-44 rounded-xl border bg-card p-5 shadow-xs transition-shadow duration-500 sm:p-7',
        flash && 'ring-2 ring-primary/60',
      )}
    >
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[0.7rem] font-medium uppercase tracking-wider text-muted-foreground">
            {articleBreadcrumb(article)}
          </p>
          <h2 id={`art-${article.key}-title`} className="mt-1 font-serif text-xl font-semibold text-foreground">
            {article.label}
          </h2>
        </div>
        <CopyButton label={article.label} text={article.text} />
      </header>
      <ArticleBody text={article.text} />
      {(article.previous.length > 0 || article.citedBy.length > 0) && (
        <div className="mt-5 flex flex-col gap-3 border-t pt-4">
          <PreviousVersions versions={article.previous} />
          <CitedBy keys={article.citedBy} />
        </div>
      )}
    </article>
  )
}
