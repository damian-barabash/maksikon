/** Small, crash-proof wrappers (private mode / disabled storage must never break the page). */
export const store = {
  get<T>(key: string, session = false): T | null {
    try {
      const raw = (session ? sessionStorage : localStorage).getItem(key)
      return raw ? (JSON.parse(raw) as T) : null
    } catch {
      return null
    }
  },
  set(key: string, value: unknown, session = false) {
    try {
      ;(session ? sessionStorage : localStorage).setItem(key, JSON.stringify(value))
    } catch {}
  },
  del(key: string, session = false) {
    try {
      ;(session ? sessionStorage : localStorage).removeItem(key)
    } catch {}
  },
}

/** The ticket created in step 1 — kept for 3 days so a reload / return continues the same ticket. */
export type OpenTicket = { number: string; token: string; view?: string | null; trade: string | null; created: number; summary?: string; price?: number | null; individual?: boolean; urgent?: boolean; completed?: boolean }
const TK = 'mk.ticket'
const TTL = 3 * 24 * 3600e3
export function saveTicket(t: OpenTicket) {
  store.set(TK, t, true)
  store.set(TK, t)
}
export function loadTicket(number?: string | null): OpenTicket | null {
  const t = store.get<OpenTicket>(TK, true) ?? store.get<OpenTicket>(TK)
  if (!t || Date.now() - t.created > TTL) return null
  if (number && t.number.toUpperCase() !== number.toUpperCase()) return null
  return t
}
export function patchTicket(p: Partial<OpenTicket>) {
  const t = loadTicket()
  if (t) saveTicket({ ...t, ...p })
}
/** last ticket number (no token) — prefill for the status page */
export const lastNumber = () => store.get<OpenTicket>(TK)?.number ?? null
/** private order-page link from the last ticket on this device (number + view token) */
export const lastView = () => {
  const t = store.get<OpenTicket>(TK)
  return t?.view ? { n: t.number, t: t.view } : null
}
