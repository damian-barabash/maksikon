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
export type EstimateItem = { code: number; name: string; unit: string; qty: number; qty_known: boolean; unit_price: number | null; included_min?: number; hourly_rate?: number; extra: string | null }
export type Estimate = {
  ok: true
  fallback: boolean
  items?: EstimateItem[]
  /** exact service price (Σ qty × unit_price), no travel inside */
  price?: number | null
  included_min?: number
  hourly_rate?: number
  overtime_step_min?: number
  /** maximum dojazd */
  travel_fee?: number
  materials_trip_fee?: number
  materials_trip_min?: number
  individual?: boolean
  needs?: { code: number; unit: string; question: string } | null
  urgent?: boolean
  trade?: string
  summary?: string
  out_of_scope?: boolean
}
export type SlotMaster = { id: string; public: boolean; name: string | null; avatar: string | null; title: Record<string, string> | string | null; languages: string[]; trades: string[]; rating_avg: number | null; rating_count: number; jobs_done: number }
export type Slots = { ok: true; window_min: number; days: { date: string; slots: { start: string; end: string; masters: string[] }[] }[]; masters: SlotMaster[] }

export type TicketStatusName = 'new' | 'contacted' | 'scheduled' | 'en_route' | 'in_progress' | 'done' | 'cancelled'
/** ticket_price() breakdown (live while in_progress, final when done) */
export type Breakdown = {
  base: number; base_source?: string; travel: number; travel_max?: number; materials_trip: boolean; trip: number; trip_fee?: number; trip_min?: number
  included_min: number; allowed_min: number; worked_min: number; extra_min: number; overtime_step_min: number; overtime_units: number; hourly_rate: number; overtime: number; total: number
  method?: string; materials_client?: number
}
export type TicketView = {
  number: string
  status: TicketStatusName
  urgent: boolean
  created_at: string
  lang: string | null
  description: string
  client_name: string | null
  address: string | null
  district: string | null
  requested_at: string | null
  scheduled_at: string | null
  items: { code: number; name: string; qty: number; unit: string; unit_price: number | null }[]
  summary: string | null
  price: number | null
  price_source: 'agreed' | 'estimate'
  terms: { travel_max: number; trip_fee: number; trip_min: number; included_min: number; hourly_rate: number; step_min: number }
  work: { started_at: string | null; finished_at: string | null; materials_trip: boolean; materials_trip_at: string | null }
  live_price: Breakdown | null
  final_price: number | null
  breakdown: Breakdown | null
  after_photos: string[]
  master: { id: string; name: string; avatar: string | null; title: Record<string, string> | string | null; phone: string | null; languages: string[] | null; rating_avg: number | null; rating_count: number; jobs_done: number; public: boolean } | null
  history: { at: string; to: string }[]
  can_cancel: boolean
  can_review: boolean
  review: { rating: number; comment: string | null; at: string } | null
}

/** public URL of an "after" photo (bucket job-photos is public) */
export const jobPhotoUrl = (path: string) => (/^(https?:|\/)/.test(path) ? path : `${SUPABASE_URL}/storage/v1/object/public/job-photos/${path.split('/').map(encodeURIComponent).join('/')}`)
