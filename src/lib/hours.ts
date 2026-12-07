import type { Hours } from '../data/site'

export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
export type DayKey = (typeof DAYS)[number]

/** Current time in Europe/Warsaw as {day index 0=mon, minutes since midnight}. */
export function warsawNow(d = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday'))
  return { day: wd < 0 ? 0 : wd, min: Number(get('hour')) * 60 + Number(get('minute')) }
}
const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

export type Callback =
  | { kind: 'soon'; minutes: number } // we're open → call back in ~N minutes
  | { kind: 'later'; offset: number; day: DayKey; from: string } // next opening (offset days from today: 0 = later today)
  | { kind: 'unknown' }

/** When will the office call back? Office hours + callback_minutes, Europe/Warsaw. */
export function callbackTime(hours: Hours | null | undefined, cbMinutes: number | null | undefined, now = new Date()): Callback {
  if (!hours) return { kind: 'unknown' }
  const cb = cbMinutes ?? 15
  const { day, min } = warsawNow(now)
  const today = hours[DAYS[day]]
  if (today && min >= toMin(today[0]) && min + cb <= toMin(today[1])) return { kind: 'soon', minutes: cb }
  if (today && min < toMin(today[0])) return { kind: 'later', offset: 0, day: DAYS[day], from: today[0] }
  for (let i = 1; i <= 7; i++) {
    const k = DAYS[(day + i) % 7]
    const h = hours[k]
    if (h) return { kind: 'later', offset: i, day: k, from: h[0] }
  }
  return { kind: 'unknown' }
}

/** Groups equal consecutive days: [["mon","fri","08:00","20:00"], ["sat","sat","09:00","16:00"], ["sun","sun",null]] */
export function groupHours(hours: Hours | null | undefined) {
  if (!hours) return []
  const out: { from: DayKey; to: DayKey; h: [string, string] | null }[] = []
  for (const d of DAYS) {
    const h = hours[d] ?? null
    const last = out[out.length - 1]
    if (last && JSON.stringify(last.h) === JSON.stringify(h)) last.to = d
    else out.push({ from: d, to: d, h })
  }
  return out
}
