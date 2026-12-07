import { createContext, useContext } from 'react'
import type { Dict } from './pl'
import type { Locale } from '../lib/paths'

export type { Dict }
export const DictCtx = createContext<Dict | null>(null)
export function useT(): Dict {
  const d = useContext(DictCtx)
  if (!d) throw new Error('DictCtx missing')
  return d
}
export const useLocale = (): Locale => useT().code

/** dictionaries are split per locale — each locale root route loads only its own */
export const loadDict: Record<Locale, () => Promise<Dict>> = {
  pl: () => import('./pl').then((m) => m.default),
  en: () => import('./en').then((m) => m.default),
  ru: () => import('./ru').then((m) => m.default),
}
