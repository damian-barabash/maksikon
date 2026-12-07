import raw from './site.json'
import type { Locale } from '../lib/paths'

export type L10n = Partial<Record<Locale, string>> & { pl?: string }
export type Unit = 'usluga' | 'szt' | 'mb' | 'm2' | 'godz' | 'punkt' | 'wycena'
export type Service = { id: string; code: number; name: L10n; unit: Unit; price_min: number | null; price_max: number | null; price_from: boolean; extra_note: L10n }
export type Trade = 'elektryk' | 'hydraulik' | 'zlota-raczka' | 'remont'
export type Category = { id: string; slug: string; name: L10n; description: L10n | null; trade: Trade; icon: string; is_test: boolean; services: Service[] }
export type City = { id: string; slug: string; name: string; kind: 'city' | 'suburb'; districts: { slug: string; name: string }[] }
export type Hours = Partial<Record<'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', [string, string] | null>>
export type SiteData = {
  company: { name: string; street: string; postal: string; city: string; nip: string; regon: string }
  phone: string | null
  email: string | null
  office_hours: Hours | null
  callback_minutes: number | null
  travel_fee: number | null
  cities: City[]
  categories: Category[]
}

export const SITE = raw as unknown as SiteData
export const CATEGORIES = SITE.categories
export const CITIES = SITE.cities
export const WARSAW = CITIES.find((c) => c.slug === 'warszawa')
export const SUBURBS = CITIES.filter((c) => c.kind === 'suburb')
export const TRAVEL_FEE = SITE.travel_fee ?? 50

export const tr = (v: L10n | null | undefined, l: Locale) => (v ? v[l] || v.pl || '' : '')
export const catsOf = (trade: Trade) => CATEGORIES.filter((c) => c.trade === trade)
export const serviceByCode = new Map(CATEGORIES.flatMap((c) => c.services.map((s) => [s.code, s] as const)))
/** lowest "od" price in a category / trade (ignores individual quotes and parts runs) */
export const minPrice = (cats: Category[]) => {
  const v = cats.flatMap((c) => c.services.map((s) => s.price_min)).filter((x): x is number => x != null && x >= 40)
  return v.length ? Math.min(...v) : null
}
