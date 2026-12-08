export type Block = string | { ul: string[] }
export type Doc = { title: string; metaDesc: string; updated: string; lead?: string; sections: { h: string; body: Block[] }[] }
export type DocKey = 'privacy' | 'cookies' | 'terms' | 'candidates'
export type LegalCtx = {
  name: string
  addr: string
  nip: string
  regon: string
  email: string | null
  phone: string | null
  site: string
  fee: string
  /** small print under prices: included time, overtime, materials trip */
  terms: string
  /** paths in the current language */
  path: { privacy: string; cookies: string; terms: string; candidates: string; status: string }
}
export const UPDATED = '2026-12-08'
