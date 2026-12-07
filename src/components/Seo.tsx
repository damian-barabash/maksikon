import { Head } from 'vite-react-ssg'
import { useMatches } from 'react-router-dom'
import { SITE_URL } from '../config'
import { useT } from '../i18n'
import { businessNode, websiteNode } from '../lib/schema'
import type { Alt } from '../lib/paths'

export type Handle = { key: string; alt: Alt }
export const useHandle = () => (useMatches().at(-1)?.handle as Handle | undefined) ?? { key: '', alt: {} }

const OG_LOCALE = { pl: 'pl_PL', en: 'en_GB', ru: 'ru_RU' } as const

/** Per-page head: unique title/description, canonical, hreflang (+x-default), OG/Twitter, JSON-LD graph. */
export default function Seo({ title, description, path, noindex, image = 'home', jsonld = [], home }: {
  title: string
  description: string
  path: string
  noindex?: boolean
  image?: string
  jsonld?: object[]
  home?: boolean
}) {
  const t = useT()
  const { alt } = useHandle()
  const url = `${SITE_URL}${path}`
  const img = `${SITE_URL}/og/${image}.png`
  const graph = { '@context': 'https://schema.org', '@graph': [businessNode(t.code, t.seo.homeDesc), ...(home ? [websiteNode(t.code)] : []), ...jsonld] }
  const langs = Object.entries(alt).filter(([, p]) => p) as [string, string][]
  return (
    <Head>
      <html lang={t.code} />
      <title>{title}</title>
      <meta name="description" content={description} />
      {noindex ? <meta name="robots" content="noindex, follow" /> : <meta name="robots" content="index, follow, max-image-preview:large" />}
      {!noindex && <link rel="canonical" href={url} />}
      {!noindex && langs.map(([l, p]) => <link key={l} rel="alternate" hrefLang={l} href={`${SITE_URL}${p}`} />)}
      {!noindex && langs.length > 0 && <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}${alt.pl ?? path}`} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Maksikon" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Maksikon — naprawy i montaż z dojazdem" />
      <meta property="og:locale" content={OG_LOCALE[t.code]} />
      {langs.filter(([l]) => l !== t.code).map(([l]) => <meta key={l} property="og:locale:alternate" content={OG_LOCALE[l as keyof typeof OG_LOCALE]} />)}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
      {!noindex && <script type="application/ld+json">{JSON.stringify(graph)}</script>}
    </Head>
  )
}
