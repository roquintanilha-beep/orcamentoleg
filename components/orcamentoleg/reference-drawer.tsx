'use client'

import { ArrowLeft, ListTree } from 'lucide-react'
import { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import type { Article } from '@/lib/articles'
import { ArticleBody } from './article-body'
import { articleBreadcrumb, CitedBy, PreviousVersions } from './article-card'
import { CopyButton } from './copy-button'
import { ReaderContext, useReader } from './reader-context'

type Props = {
  stack: string[]
  articlesByKey: Map<string, Article>
  onPush: (key: string) => void
  onBack: () => void
  onClose: () => void
  onReveal: (key: string) => void
}

export function ReferenceDrawer({ stack, articlesByKey, onPush, onBack, onClose, onReveal }: Props) {
  const parent = useReader()
  const currentKey = stack[stack.length - 1]
  const article = currentKey ? articlesByKey.get(currentKey) : undefined

  const ctx = useMemo(
    () => ({ ...parent, activeRef: null, openRef: onPush }),
    [parent, onPush],
  )

  return (
    <Sheet open={stack.length > 0} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {article && (
          <>
            <SheetHeader className="border-b px-5 pt-5 pb-4 pr-12">
              <div className="flex items-center gap-2">
                {stack.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={onBack}
                    aria-label="Voltar ao artigo anterior"
                    className="-ml-2"
                  >
                    <ArrowLeft aria-hidden="true" />
                  </Button>
                )}
                <SheetTitle className="font-serif text-xl font-semibold">{article.label}</SheetTitle>
              </div>
              <SheetDescription className="text-xs uppercase tracking-wider">
                {articleBreadcrumb(article)}
              </SheetDescription>
              {stack.length > 1 && (
                <nav aria-label="Trilha de remissões" className="mt-2 flex flex-wrap gap-1 text-xs text-muted-foreground">
                  {stack.map((k, i) => (
                    <span key={`${k}-${i}`}>
                      {i > 0 && <span aria-hidden="true"> → </span>}
                      <span className={i === stack.length - 1 ? 'font-semibold text-foreground' : ''}>art. {k}</span>
                    </span>
                  ))}
                </nav>
              )}
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <ReaderContext.Provider value={ctx}>
                <ArticleBody text={article.text} />
                {(article.previous.length > 0 || article.citedBy.length > 0) && (
                  <div className="mt-5 flex flex-col gap-3 border-t pt-4">
                    <PreviousVersions versions={article.previous} />
                    <CitedBy keys={article.citedBy} />
                  </div>
                )}
              </ReaderContext.Provider>
            </div>

            <div className="flex items-center justify-between gap-2 border-t bg-muted/40 px-5 py-3">
              <CopyButton label={article.label} text={article.text} />
              <Button type="button" variant="outline" size="sm" onClick={() => onReveal(article.key)}>
                <ListTree aria-hidden="true" />
                Ver na lista
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
