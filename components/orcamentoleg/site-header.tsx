'use client'

import { BookOpenText, Moon, Search, Sun, X } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TabsList, TabsTrigger } from '@/components/ui/tabs'

type Props = {
  query: string
  onQueryChange: (value: string) => void
}

export function SiteHeader({ query, onQueryChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const { resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement
      const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable
      if (e.key === '/' && !typing) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/75">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 pt-3 pb-2 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookOpenText className="size-5" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <h1 className="font-serif text-lg font-semibold tracking-tight">
                Orçamento<span className="text-primary">LEG</span>
              </h1>
              <p className="hidden text-xs text-muted-foreground sm:block">Resolução nº 1/2006-CN · CMO</p>
            </div>
          </div>

          <div className="relative ml-auto hidden flex-1 md:block md:max-w-lg">
            <SearchField inputRef={inputRef} query={query} onQueryChange={onQueryChange} />
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="ml-auto md:ml-0"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label="Alternar modo escuro"
          >
            <Sun className="dark:hidden" aria-hidden="true" />
            <Moon className="hidden dark:block" aria-hidden="true" />
          </Button>
        </div>

        <div className="relative md:hidden">
          <SearchField inputRef={inputRef} query={query} onQueryChange={onQueryChange} mobile />
        </div>

        <TabsList variant="line" className="-mb-2 h-9 w-full justify-start gap-4 sm:w-fit">
          <TabsTrigger value="artigos" className="flex-none px-1">
            Artigos
          </TabsTrigger>
          <TabsTrigger value="indice" className="flex-none px-1">
            Índice Remissivo
          </TabsTrigger>
        </TabsList>
      </div>
    </header>
  )
}

function SearchField({
  inputRef,
  query,
  onQueryChange,
  mobile,
}: Props & { inputRef: React.RefObject<HTMLInputElement | null>; mobile?: boolean }) {
  const id = mobile ? 'busca-mobile' : 'busca'
  return (
    <>
      <label htmlFor={id} className="sr-only">
        Buscar na Resolução
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        ref={mobile ? undefined : inputRef}
        id={id}
        type="search"
        inputMode="search"
        autoComplete="off"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Buscar artigo (ex: 45) ou termo (ex: emenda de bancada)"
        className="h-10 bg-card pr-16 pl-9 text-base md:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
        {query ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onQueryChange('')}
            aria-label="Limpar busca"
          >
            <X aria-hidden="true" />
          </Button>
        ) : (
          !mobile && (
            <kbd className="rounded border bg-muted px-1.5 py-0.5 font-sans text-[0.65rem] text-muted-foreground">
              /
            </kbd>
          )
        )}
      </div>
    </>
  )
}
