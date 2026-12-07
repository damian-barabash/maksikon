import { SITE_URL } from '../config'
import { CITIES, SITE, type Category, tr } from '../data/site'
import { priceLabel } from './format'
import type { Locale } from './paths'

const ORG = `${SITE_URL}/#business`
const DAYS: Record<string, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' }

export const address = () => ({
  '@type': 'PostalAddress',
  streetAddress: SITE.company.street.replace(/^ul\.\s*/i, 'ul. '),
  postalCode: SITE.company.postal,
  addressLocality: SITE.company.city,
  addressRegion: 'mazowieckie',
  addressCountry: 'PL',
})
export const areaServed = () => CITIES.map((c) => ({ '@type': 'City', name: c.name }))

/** priceRange from the DB price list, e.g. "40–2300 PLN" */
const priceRange = () => {
  const v = SITE.categories.flatMap((c) => c.services.map((s) => s.price_min)).filter((x): x is number => x != null && x >= 40)
  return v.length ? `${Math.min(...v)}–${Math.max(...v)} PLN` : undefined
}

/** Organization + local business (every page). No AggregateRating — no public reviews yet. */
export function businessNode(l: Locale, description: string) {
  const hours = SITE.office_hours
  return {
    '@type': ['HomeAndConstructionBusiness', 'Organization'],
    '@id': ORG,
    name: 'Maksikon',
    legalName: SITE.company.name,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/email/logo.png`,
    image: `${SITE_URL}/og/home.png`,
    description,
    slogan: 'Naprawy i montaż z dojazdem.',
    address: address(),
    taxID: SITE.company.nip,
    vatID: `PL${SITE.company.nip}`,
    identifier: [
      { '@type': 'PropertyValue', propertyID: 'NIP', value: SITE.company.nip },
      { '@type': 'PropertyValue', propertyID: 'REGON', value: SITE.company.regon },
    ],
    areaServed: areaServed(),
    priceRange: priceRange(),
    currenciesAccepted: 'PLN',
    paymentAccepted: 'Cash, Credit Card',
    knowsLanguage: ['pl', 'en', 'ru'],
    ...(SITE.phone ? { telephone: SITE.phone } : {}),
    ...(SITE.email ? { email: SITE.email } : {}),
    ...(hours
      ? {
          openingHoursSpecification: Object.entries(hours)
            .filter(([, h]) => h)
            .map(([d, h]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${DAYS[d]}`, opens: h![0], closes: h![1] })),
        }
      : {}),
    inLanguage: l,
  }
}

export function websiteNode(l: Locale) {
  return { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: 'Maksikon', inLanguage: l, publisher: { '@id': ORG } }
}

const UNIT_TEXT: Record<string, string> = { szt: 'szt.', mb: 'mb', m2: 'm²', godz: 'godz.', punkt: 'punkt', usluga: 'usługa' }
export function offerCatalog(name: string, cats: Category[], l: Locale, limit = 40) {
  const items = cats.flatMap((c) => c.services).filter((s) => s.price_min != null).slice(0, limit)
  return {
    '@type': 'OfferCatalog',
    name,
    itemListElement: items.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: tr(s.name, l) },
      priceCurrency: 'PLN',
      ...(s.price_from ? {} : { price: s.price_min }),
      description: priceLabel(s, l),
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        priceCurrency: 'PLN',
        ...(s.price_from ? { minPrice: s.price_min } : { price: s.price_min }),
        ...(s.price_max ? { maxPrice: s.price_max } : {}),
        unitText: UNIT_TEXT[s.unit] ?? s.unit,
      },
    })),
  }
}

const TRADE_TYPE: Record<string, string> = { elektryk: 'Electrician', hydraulik: 'Plumber', 'zlota-raczka': 'HomeAndConstructionBusiness', remont: 'GeneralContractor', malowanie: 'HousePainter' }

/** Trade landing (and local) page: Service with provider + offers. Electrician / Plumber / HousePainter subtype. */
export function serviceNode(o: { url: string; name: string; serviceType: string; trade: string; description: string; cats: Category[]; l: Locale; area?: string }) {
  return [
    {
      '@type': TRADE_TYPE[o.trade] ?? 'HomeAndConstructionBusiness',
      '@id': `${o.url}#business`,
      name: o.name,
      url: o.url,
      image: `${SITE_URL}/og/${o.trade === 'malowanie' ? 'remont' : o.trade}.png`,
      parentOrganization: { '@id': ORG },
      address: address(),
      areaServed: o.area ? { '@type': 'Place', name: o.area } : areaServed(),
      priceRange: priceRange(),
      ...(SITE.phone ? { telephone: SITE.phone } : {}),
    },
    {
      '@type': 'Service',
      '@id': `${o.url}#service`,
      name: o.name,
      serviceType: o.serviceType,
      description: o.description,
      provider: { '@id': ORG },
      areaServed: o.area ? { '@type': 'Place', name: o.area } : areaServed(),
      url: o.url,
      hasOfferCatalog: offerCatalog(o.serviceType, o.cats, o.l),
    },
  ]
}

export const faqNode = (items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
})

export const crumbsNode = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE_URL}${c.path}` })),
})
