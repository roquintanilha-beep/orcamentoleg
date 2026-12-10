'use client'

import { createContext, useContext } from 'react'

export type ReaderContextValue = {
  validKeys: Set<string>
  terms: string[]
  activeRef: string | null
  openRef: (key: string) => void
}

export const ReaderContext = createContext<ReaderContextValue | null>(null)

export function useReader() {
  const ctx = useContext(ReaderContext)
  if (!ctx) throw new Error('useReader must be used inside ReaderContext')
  return ctx
}
