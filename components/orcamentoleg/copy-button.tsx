'use client'

import { Check, Copy } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

export function CopyButton({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(`${text}\n\n(Resolução nº 1/2006-CN)`)
      setCopied(true)
      toast.success(`${label} copiado`)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Não foi possível copiar o texto')
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleCopy}
      aria-label={`Copiar texto do ${label}`}
      className="shrink-0 gap-1.5 text-muted-foreground hover:text-foreground"
    >
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      <span className="hidden sm:inline">{copied ? 'Copiado' : 'Copiar'}</span>
    </Button>
  )
}
