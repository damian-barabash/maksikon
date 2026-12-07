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
  // <meta charset> must be within the first 1024 bytes (Head tags are injected before it) + preload the LCP hero photo
  {
    const before = html
    html = html.replace(/<meta charset="UTF-8"\s*\/?>/i, '').replace('<head>', '<head><meta charset="UTF-8">')
    const hero = html.match(/<img[^>]*fetchpriority="high"[^>]*>/)?.[0]
    if (hero && !html.includes('rel="preload" as="image"')) {
      const src = hero.match(/ src="([^"]+)"/)?.[1], set = hero.match(/ srcset="([^"]+)"/)?.[1], sizes = hero.match(/ sizes="([^"]+)"/)?.[1]
      if (src) html = html.replace('</title>', `</title><link rel="preload" as="image" href="${src}"${set ? ` imagesrcset="${set}"` : ''}${sizes ? ` imagesizes="${sizes}"` : ''} fetchpriority="high">`)
    }
    if (html !== before) writeFileSync(f, html)
  }
  const canon = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1]
  if (!canon || /<meta[^>]*name="robots" content="noindex/.test(html)) continue
  const alts = [...html.matchAll(/<link[^>]*rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => ({ l: m[1], href: m[2] }))
  urls.push({ loc: canon, alts })
}
urls.sort((a, b) => a.loc.localeCompare(b.loc))
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  // no <lastmod>/<priority>: the site is rebuilt nightly, a daily-changing lastmod would be inaccurate (Google then ignores it); priority is ignored by Google
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n${u.alts.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.l}" href="${a.href}"/>`).join('\n')}${u.alts.length ? '\n' : ''}  </url>`)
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
