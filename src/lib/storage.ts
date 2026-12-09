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
export type OpenTicket = { number: string; token: string; email?: string | null; view?: string | null; trade: string | null; created: number; phone?: string; summary?: string; price?: number | null; individual?: boolean; urgent?: boolean; completed?: boolean }
const TK = 'mk.ticket'
const TTL = 3 * 24 * 3600e3
export function saveTicket(t: OpenTicket) {
  store.set(TK, t, true)
  store.set(TK, t)
}
/** A brand-new ticket: forget every old wizard draft. Ticket numbers can repeat (sequence reset),
 *  so a stale draft must never be picked up by a new order. */
export function startTicket(t: OpenTicket) {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k && k.startsWith('mk.req.')) localStorage.removeItem(k)
    }
  } catch {}
  saveTicket(t)
}
/** Draft of the details wizard — bound to number AND token (unique per ticket). */
export const draftKey = (t: { number: string; token: string }) => `mk.req.${t.number}.${t.token.slice(0, 12)}`

/** The only thing remembered between orders: e-mail for the same phone number (client can change it). */
const CK = 'mk.client'
const phoneKey = (p: string) => p.replace(/\D/g, '').slice(-9)
export function rememberEmail(phone: string | null | undefined, email: string) {
  if (!phone || !email) return
  store.set(CK, { p: phoneKey(phone), e: email.trim() })
}
export function emailForPhone(phone: string): string | null {
  const c = store.get<{ p: string; e: string }>(CK)
  return c && c.p && c.p === phoneKey(phone) ? c.e : null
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
