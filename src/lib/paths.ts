export const LOCALES = ['pl', 'en', 'ru'] as const
export type Locale = (typeof LOCALES)[number]
export type Alt = Partial<Record<Locale, string>>

/** Static pages: path per locale (always with a trailing slash — GitHub Pages serves /x/index.html). */
export const P = {
  home: { pl: '/', en: '/en/', ru: '/ru/' },
  prices: { pl: '/cennik/', en: '/en/prices/', ru: '/ru/ceny/' },
  status: { pl: '/status/', en: '/en/status/', ru: '/ru/status/' },
  request: { pl: '/zgloszenie/', en: '/en/request/', ru: '/ru/zayavka/' },
  careers: { pl: '/praca/', en: '/en/careers/', ru: '/ru/rabota/' },
  areas: { pl: '/obszar-dzialania/', en: '/en/service-area/', ru: '/ru/rayony/' },
  privacy: { pl: '/polityka-prywatnosci/', en: '/en/privacy-policy/', ru: '/ru/konfidencialnost/' },
  cookies: { pl: '/polityka-cookies/', en: '/en/cookie-policy/', ru: '/ru/cookies/' },
  terms: { pl: '/regulamin/', en: '/en/terms/', ru: '/ru/pravila/' },
  candidates: { pl: '/klauzula-kandydaci/', en: '/en/candidate-notice/', ru: '/ru/kandidatam/' },
} satisfies Record<string, Record<Locale, string>>
export type PageKey = keyof typeof P

/** Trade landing pages (malowanie = a sub-landing of the "remont" trade). */
export const LANDINGS = ['elektryk', 'hydraulik', 'zlota-raczka', 'remont', 'malowanie'] as const
export type Landing = (typeof LANDINGS)[number]
export const LP: Record<Landing, Record<Locale, string>> = {
  elektryk: { pl: '/elektryk-warszawa/', en: '/en/electrician-warsaw/', ru: '/ru/elektrik-varshava/' },
  hydraulik: { pl: '/hydraulik-warszawa/', en: '/en/plumber-warsaw/', ru: '/ru/santehnik-varshava/' },
  'zlota-raczka': { pl: '/zlota-raczka-warszawa/', en: '/en/handyman-warsaw/', ru: '/ru/master-na-chas-varshava/' },
  remont: { pl: '/remont-warszawa/', en: '/en/renovation-warsaw/', ru: '/ru/remont-varshava/' },
  malowanie: { pl: '/malowanie-warszawa/', en: '/en/painting-warsaw/', ru: '/ru/pokraska-sten-varshava/' },
}
/** Trades with local (district / suburb) pages — PL only. */
export const AREA_TRADES = ['elektryk', 'hydraulik', 'zlota-raczka'] as const
export type AreaTrade = (typeof AREA_TRADES)[number]

export const catPath = (l: Locale, slug: string) => `${P.prices[l]}${slug}/`
export const areaPath = (trade: AreaTrade, area: { slug: string; city: string }) =>
  area.city === 'warszawa' ? `/${trade}-warszawa/${area.slug}/` : `/${trade}-${area.slug}/`

export const localeOf = (pathname: string): Locale => (/^\/en(\/|$)/.test(pathname) ? 'en' : /^\/ru(\/|$)/.test(pathname) ? 'ru' : 'pl')
