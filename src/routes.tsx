import type { ComponentType } from 'react'
import type { RouteRecord } from 'vite-react-ssg'
import Layout from './components/Layout'
import { CATEGORIES, SUBURBS, WARSAW } from './data/site'
import { loadDict } from './i18n'
import { AREA_TRADES, areaPath, catPath, LANDINGS, LOCALES, LP, P, type Alt, type Locale, type PageKey } from './lib/paths'
import Home from './pages/Home'

/**
 * After a new deploy a browser holding old HTML may ask for a chunk that no longer exists →
 * reload once, silently, instead of a white screen.
 */
function RouteError() {
  if (typeof window !== 'undefined') {
    const k = 'mk.reload'
    let once = false
    try {
      once = sessionStorage.getItem(k) === location.pathname
      if (!once) sessionStorage.setItem(k, location.pathname)
    } catch {}
    if (!once) location.reload()
  }
  return (
    <div style={{ padding: '120px 24px', textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <p>Nie udało się załadować strony. / The page failed to load.</p>
      <p><a href="/">maksikon.pl</a></p>
    </div>
  )
}

type Mod = { default: ComponentType<any> }
const lazy = (imp: () => Promise<Mod>, props: Record<string, unknown> = {}) => async () => {
  const m = await imp()
  const C = m.default
  return { element: <C {...props} /> }
}

type Page = { key: string; path: Alt; lazy?: ReturnType<typeof lazy>; element?: React.ReactElement }
const stat = (k: PageKey, imp: () => Promise<Mod>, props: Record<string, unknown> = {}): Page => ({ key: k, path: P[k], lazy: lazy(imp, props) })

const PAGES: Page[] = [
  { key: 'home', path: P.home, element: <Home /> },
  stat('prices', () => import('./pages/Prices')),
  ...CATEGORIES.map((c): Page => ({ key: `cat:${c.slug}`, path: { pl: catPath('pl', c.slug), en: catPath('en', c.slug), ru: catPath('ru', c.slug) }, lazy: lazy(() => import('./pages/Category'), { slug: c.slug }) })),
  ...LANDINGS.map((k): Page => ({ key: `lp:${k}`, path: LP[k], lazy: lazy(() => import('./pages/Landing'), { k }) })),
  stat('areas', () => import('./pages/AreasIndex')),
  stat('status', () => import('./pages/Status')),
  stat('request', () => import('./pages/Request')),
  stat('careers', () => import('./pages/Careers')),
  stat('privacy', () => import('./pages/Legal'), { doc: 'privacy' }),
  stat('cookies', () => import('./pages/Legal'), { doc: 'cookies' }),
  stat('terms', () => import('./pages/Legal'), { doc: 'terms' }),
  stat('candidates', () => import('./pages/Legal'), { doc: 'candidates' }),
  // local pages: trade × district / suburb (Polish only)
  ...AREA_TRADES.flatMap((trade) => [
    ...(WARSAW?.districts ?? []).map((d): Page => ({ key: `area:${trade}:${d.slug}`, path: { pl: areaPath(trade, { slug: d.slug, city: 'warszawa' }) }, lazy: lazy(() => import('./pages/AreaPage'), { trade, slug: d.slug }) })),
    ...SUBURBS.map((c): Page => ({ key: `area:${trade}:${c.slug}`, path: { pl: areaPath(trade, { slug: c.slug, city: c.slug }) }, lazy: lazy(() => import('./pages/AreaPage'), { trade, slug: c.slug }) })),
  ]),
]

const notFound = lazy(() => import('./pages/NotFound'))

const site: RouteRecord[] = LOCALES.map((l: Locale) => {
  const root = l === 'pl' ? '/' : `/${l}`
  const rel = (p: string) => p.slice(root.length).replace(/^\/|\/$/g, '')
  return {
    path: root,
    lazy: async () => {
      const dict = await loadDict[l]()
      return { element: <Layout dict={dict} /> }
    },
    errorElement: <RouteError />,
    children: [
      ...PAGES.filter((p) => p.path[l]).map((p) => {
        const r = rel(p.path[l]!)
        const handle = { key: p.key, alt: p.path }
        const base = p.element ? { element: p.element } : { lazy: p.lazy }
        return r ? { path: r, handle, ...base } : { index: true as const, handle, ...base }
      }),
      // '404' is generated as a file (copied to dist/404.html for GitHub Pages); '*' catches the rest in the browser
      ...(l === 'pl' ? [{ path: '404', lazy: notFound, handle: { key: '404', alt: P.home } }] : []),
      { path: '*', lazy: notFound, handle: { key: '404', alt: P.home } },
    ],
  }
})

export const routes: RouteRecord[] = site
