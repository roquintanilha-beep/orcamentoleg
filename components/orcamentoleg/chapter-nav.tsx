'use client'

import type { Chapter } from '@/lib/articles'
import { cn } from '@/lib/utils'

function toTitleCase(value: string) {
  const minor = new Set(['da', 'das', 'de', 'do', 'dos', 'e', 'sobre', 'com', 'a', 'o'])
  return value
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && minor.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')
}

export function ChapterNav({ chapters, onSelect }: { chapters: Chapter[]; onSelect: (key: string) => void }) {
  const hasTitles = chapters.some((c) => c.level === 'title')

  return (
    <nav aria-label="Sumário por título e capítulo">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sumário</p>
      <ol className="flex flex-col gap-0.5">
        {chapters.map((c, idx) => {
          const isTitle = c.level === 'title'
          return (
            <li key={`${c.level}-${c.label}-${c.firstKey}-${idx}`} className={cn(isTitle && idx > 0 && 'mt-3')}>
              <button
                type="button"
                onClick={() => onSelect(c.firstKey)}
                className={cn(
                  'flex w-full flex-col rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent/60',
                  !isTitle && hasTitles && 'ml-2 border-l border-border pl-3',
                )}
              >
                <span
                  className={cn(
                    'text-[0.65rem] font-semibold uppercase tracking-wider',
                    isTitle ? 'text-primary' : 'text-primary/80',
                  )}
                >
                  {c.label} · art. {c.firstKey}
                </span>
                <span
                  className={cn(
                    'leading-snug',
                    isTitle ? 'text-sm font-semibold text-foreground' : 'text-xs text-foreground/80',
                  )}
                >
                  {toTitleCase(c.title)}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export { toTitleCase }
