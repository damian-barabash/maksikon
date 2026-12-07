import { SUPABASE_KEY, SUPABASE_URL } from '../config'

const headers = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }

export class ApiError extends Error {
  constructor(public code: string, public fields: string[] = [], public status = 0) {
    super(code)
  }
}

/** POST /rest/v1/rpc/<name> (public RPCs). */
export async function rpc<T>(name: string, args: Record<string, unknown> = {}, signal?: AbortSignal): Promise<T> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, { method: 'POST', headers, body: JSON.stringify(args), signal })
  if (!r.ok) throw new ApiError(r.status >= 500 ? 'server' : 'http', [], r.status)
  return r.json() as Promise<T>
}

/** Edge Function `api` — body {action, ...}. Throws ApiError on {ok:false}. */
export async function api<T = Record<string, unknown>>(action: string, body: Record<string, unknown>, opts: { signal?: AbortSignal; keepalive?: boolean } = {}): Promise<T> {
  let r: Response
  try {
    r = await fetch(`${SUPABASE_URL}/functions/v1/api`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ action, ...body }),
      signal: opts.signal,
      keepalive: opts.keepalive,
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ApiError('network')
  }
  const j = (await r.json().catch(() => null)) as ({ ok?: boolean; error?: string; fields?: string[] } & T) | null
  if (!j) throw new ApiError('server', [], r.status)
  if (j.ok === false) throw new ApiError(j.error || 'server', j.fields || [], r.status)
  return j as T
}

// ───────── contract types ─────────
export type EstimateItem = { code: number; name: string; unit: string; qty: number; qty_known: boolean; unit_min: number | null; unit_max: number | null; from: boolean; extra: string | null }
export type Estimate = {
  ok: true
  fallback: boolean
  items?: EstimateItem[]
  low?: number | null
  high?: number | null
  travel_fee?: number
  individual?: boolean
  needs?: { code: number; unit: string; question: string } | null
  urgent?: boolean
  trade?: string
  summary?: string
  out_of_scope?: boolean
}
export type SlotMaster = { id: string; public: boolean; name: string | null; avatar: string | null; title: Record<string, string> | string | null; languages: string[]; trades: string[]; rating_avg: number | null; rating_count: number; jobs_done: number }
export type Slots = { ok: true; window_min: number; days: { date: string; slots: { start: string; end: string; masters: string[] }[] }[]; masters: SlotMaster[] }
export type TicketStatus = {
  number: string
  status: 'new' | 'contacted' | 'scheduled' | 'en_route' | 'in_progress' | 'done' | 'cancelled'
  urgent: boolean
  created_at: string
  description: string
  scheduled_at: string | null
  agreed_price: number | null
  estimate: { low: number | null; high: number | null } | null
  address: string | null
  master: { name: string; avatar: string | null; title: Record<string, string> | string | null; rating_avg: number | null; rating_count: number } | null
  history: { at: string; to: string }[]
  can_cancel: boolean
}
