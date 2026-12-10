'use client'

import { Fragment, useMemo, type ReactNode } from 'react'
import { parseCrossRefs } from '@/lib/cross-refs'
import { findTermRanges } from '@/lib/text'
import { cn } from '@/lib/utils'
import { useReader } from './reader-context'

const LEAD_LABEL = /^(Art\.\s*\d+(?:-[A-Z])?\s*[º°]?\.?|§\s*\d+\s*[º°]?|Parágrafo único\.?)/
const NOTE = /(\((?:Redação dada|Incluíd[oa]|Revogad[oa]|Acrescid[oa]|Renumerad[oa]|Vide|Vigência)[^)]*\))/g

function Highlighted({ text }: { text: string }) {
  const { terms } = useReader()
  const ranges = findTermRanges(text, terms)
  if (ranges.length === 0) return <>{text}</>

  const parts: ReactNode[] = []
  let cursor = 0
  ranges.forEach(([start, end], i) => {
    if (start > cursor) parts.push(text.slice(cursor, start))
    parts.push(
      <mark key={i} className="rounded-sm bg-highlight px-0.5 text-highlight-foreground">
        {text.slice(start, end)}
      </mark>,
    )
    cursor = end
  })
  if (cursor < text.length) parts.push(text.slice(cursor))
  return <>{parts}</>
}

function TextWithNotes({ text }: { text: string }) {
  const pieces = text.split(NOTE)
  return (
    <>
      {pieces.map((piece, i) =>
        i % 2 === 1 ? (
          <span key={i} className="font-sans text-[0.8em] italic text-muted-foreground">
            <Highlighted text={piece} />
          </span>
        ) : (
          <Highlighted key={i} text={piece} />
        ),
      )}
    </>
  )
}

function Paragraph({ text }: { text: string }) {
  const { validKeys, openRef, activeRef } = useReader()

  const leadMatch = text.match(LEAD_LABEL)
  const lead = leadMatch ? leadMatch[1] : ''
  const rest = text.slice(lead.length)
  const segments = useMemo(() => parseCrossRefs(rest, { ownNorm: 'res1', ownKeys: validKeys ?? new Set() }), [rest, validKeys])

  const kind = /^(§|Parágrafo único)/.test(text)
    ? 'paragrafo'
    : /^[IVXLC]+\s*[-–]/.test(text)
      ? 'inciso'
      : /^[a-z]\)/.test(text)
        ? 'alinea'
        : 'caput'

  return (
    <p
      className={cn(
        'text-pretty',
        kind === 'inciso' && 'pl-4 sm:pl-6',
        kind === 'alinea' && 'pl-8 sm:pl-12',
      )}
    >
      {lead && (
        <strong className="font-semibold text-foreground">
          <Highlighted text={lead} />
        </strong>
      )}
      {segments.map((seg, i) =>
        seg.type === 'text' ? (
          <TextWithNotes key={i} text={seg.text} />
        ) : (
          <button
            key={i}
            type="button"
            onClick={() => openRef(seg.key)}
            aria-label={`Abrir art. ${seg.key} no painel lateral`}
            className={cn(
              'cursor-pointer rounded-sm font-medium text-primary underline decoration-primary/40 decoration-1 underline-offset-[3px] transition-colors hover:bg-accent hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
              activeRef === seg.key && 'bg-highlight text-highlight-foreground',
            )}
          >
            {seg.text}
          </button>
        ),
      )}
    </p>
  )
}

export function ArticleBody({ text, className }: { text: string; className?: string }) {
  const paragraphs = useMemo(
    () =>
      text
        .split(/\n\n+/)
        .map((p) => p.trim())
        .filter(Boolean),
    [text],
  )

  return (
    <div className={cn('flex flex-col gap-3 font-serif text-[1.0625rem] leading-[1.75] text-card-foreground/90', className)}>
      {paragraphs.map((p, i) => (
        <Fragment key={i}>
          <Paragraph text={p} />
        </Fragment>
      ))}
    </div>
  )
}
