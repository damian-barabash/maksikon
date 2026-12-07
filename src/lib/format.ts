import type { Service, Unit } from '../data/site'
import type { Locale } from './paths'

const nf = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 })
/** "1 200" with a non-breaking space (same in every language — prices are in PLN) */
export const num = (n: number) => nf.format(n).replace(/\s/g, ' ')
export const CUR: Record<Locale, string> = { pl: 'zł', en: 'zł', ru: 'зл' }
export const money = (n: number, l: Locale) => `${num(n)} ${CUR[l]}`

const UNITS: Record<Locale, Record<Unit, string>> = {
  pl: { usluga: '', szt: 'szt.', mb: 'mb', m2: 'm²', godz: 'godz.', punkt: 'punkt', wycena: '' },
  en: { usluga: '', szt: 'pc', mb: 'm', m2: 'm²', godz: 'h', punkt: 'point', wycena: '' },
  ru: { usluga: '', szt: 'шт.', mb: 'пог. м', m2: 'м²', godz: 'час', punkt: 'точка', wycena: '' },
}
export const unitLabel = (u: Unit | string, l: Locale) => UNITS[l][u as Unit] ?? ''

const FROM: Record<Locale, string> = { pl: 'od', en: 'from', ru: 'от' }
const INDIVIDUAL: Record<Locale, string> = { pl: 'wycena indywidualna', en: 'individual quote', ru: 'индивидуальная оценка' }
export const fromWord = (l: Locale) => FROM[l]

/** "od 80 zł / szt.", "180 zł", "wycena indywidualna" */
export function priceLabel(s: Pick<Service, 'price_min' | 'price_max' | 'price_from' | 'unit'>, l: Locale) {
  if (s.price_min == null || s.unit === 'wycena') return INDIVIDUAL[l]
  const u = unitLabel(s.unit, l)
  const base = s.price_max != null && s.price_max > s.price_min ? `${num(s.price_min)}–${money(s.price_max, l)}` : money(s.price_min, l)
  return `${s.price_from ? FROM[l] + ' ' : ''}${base}${u ? ` / ${u}` : ''}`
}

export const floor10 = (n: number) => Math.floor(n / 10) * 10
export const ceil10 = (n: number) => Math.ceil(n / 10) * 10

const dateLoc: Record<Locale, string> = { pl: 'pl-PL', en: 'en-GB', ru: 'ru-RU' }
export const fmtDate = (iso: string, l: Locale, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) =>
  new Intl.DateTimeFormat(dateLoc[l], { timeZone: 'Europe/Warsaw', ...opts }).format(new Date(iso))
export const dateLocale = (l: Locale) => dateLoc[l]
