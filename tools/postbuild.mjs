// After vite-react-ssg: sitemap.xml (with hreflang), robots.txt, 404.html, .nojekyll, font preloads.
import { copyFileSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const DIST = 'dist'
const SITE = (process.env.SITE_URL || 'https://maksikon.pl').replace(/\/$/, '')
const NOINDEX_PATHS = ['/zgloszenie/', '/en/request/', '/ru/zayavka/']

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f)
  return statSync(p).isDirectory() ? walk(p) : [p]
})
const files = walk(DIST)
const htmls = files.filter((f) => f.endsWith('index.html'))

// ── font preloads (only the subset that page needs) ──
const asset = (re) => files.map((f) => '/' + relative(DIST, f).split('\\').join('/')).find((f) => re.test(f))
const onestLatin = asset(/onest-latin-wght-normal-[\w-]+\.woff2$/)
const onestLatinExt = asset(/onest-latin-ext-wght-normal-[\w-]+\.woff2$/)
const onestCyr = asset(/onest-cyrillic-wght-normal-[\w-]+\.woff2$/)
const pre = (href) => (href ? `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>` : '')

const today = new Date().toISOString().slice(0, 10)
const urls = []
for (const f of htmls) {
  let html = readFileSync(f, 'utf8')
  const ru = /<html[^>]*lang="ru"/.test(html)
  const pl = /<html[^>]*lang="pl"/.test(html)
  if (!html.includes('rel="preload" href="/assets/onest')) {
    const links = [pre(ru ? onestCyr : onestLatin), pl ? pre(onestLatinExt) : ''].join('')
    html = html.replace('</title>', `</title>${links}`)
    writeFileSync(f, html)
  }
  const canon = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1]
  if (!canon || /<meta[^>]*name="robots" content="noindex/.test(html)) continue
  const alts = [...html.matchAll(/<link[^>]*rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => ({ l: m[1], href: m[2] }))
  urls.push({ loc: canon, alts })
}
urls.sort((a, b) => a.loc.localeCompare(b.loc))
const prio = (u) => {
  const p = u.replace(SITE, '')
  if (p === '/' || p === '/en/' || p === '/ru/') return '1.0'
  if (/-warszawa\/$|warsaw\/$|varshava\/$|^\/(cennik|en\/prices|ru\/ceny)\/$/.test(p)) return '0.9'
  if (/^\/(elektryk|hydraulik|zlota-raczka)-/.test(p)) return '0.7'
  return '0.6'
}
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${prio(u.loc)}</priority>\n${u.alts.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.l}" href="${a.href}"/>`).join('\n')}${u.alts.length ? '\n' : ''}  </url>`)
  .join('\n')}
</urlset>
`
writeFileSync(join(DIST, 'sitemap.xml'), xml)

writeFileSync(
  join(DIST, 'robots.txt'),
  `User-agent: *
Allow: /
${NOINDEX_PATHS.map((p) => `Disallow: ${p}`).join('\n')}
Disallow: /404/

Sitemap: ${SITE}/sitemap.xml
`,
)

// GitHub Pages serves /404.html for unknown paths
if (existsSync(join(DIST, '404/index.html'))) copyFileSync(join(DIST, '404/index.html'), join(DIST, '404.html'))
writeFileSync(join(DIST, '.nojekyll'), '')

console.log(`postbuild: ${htmls.length} pages, ${urls.length} in sitemap`)
