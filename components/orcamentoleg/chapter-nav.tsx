'use client'

import type { Chapter } from '@/lib/articles'

function toTitleCase(value: string) {
  const minor = new Set(['da', 'das', 'de', 'do', 'dos', 'e', 'sobre', 'com', 'a', 'o'])
  return value
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && minor.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')
}

export function ChapterNav({ chapters, onSelect }: { chapters: Chapter[]; onSelect: (key: string) => void }) {
  return (
    <nav aria-label="Sumário por capítulo">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sumário</p>
      <ol className="flex flex-col gap-0.5">
        {chapters.map((c) => (
          <li key={c.label}>
            <button
              type="button"
              onClick={() => onSelect(c.firstKey)}
              className="flex w-full flex-col rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent/60"
            >
              <span className="text-[0.65rem] font-semibold uppercase tracking-wider text-primary">
                {c.label} · art. {c.firstKey}
              </span>
              <span className="text-sm leading-snug text-foreground/80">{toTitleCase(c.title)}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export { toTitleCase }
