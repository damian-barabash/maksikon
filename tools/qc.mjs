// QC: screenshots (390×844 + 1440×900, PL/EN/RU) and horizontal-overflow check at 375px.
// Usage: npm run build && (npm run preview &) && npm run qc   [QC_URL=http://localhost:4317]
import { mkdirSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const BASE = process.env.QC_URL || 'http://localhost:4317'
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const OUT = 'qc'
mkdirSync(OUT, { recursive: true })

const SHOTS = [
  ['pl-home', '/'], ['en-home', '/en/'], ['ru-home', '/ru/'],
  ['pl-elektryk', '/elektryk-warszawa/'], ['en-plumber', '/en/plumber-warsaw/'], ['ru-master', '/ru/master-na-chas-varshava/'],
  ['pl-cennik', '/cennik/'], ['pl-area', '/hydraulik-warszawa/mokotow/'], ['pl-status', '/status/'], ['pl-order', '/status/?n=MK-2612-0001&t=3d24e976e82f401ad16a81cf0dc1fa62'], ['ru-order', '/ru/status/?n=MK-2612-0001&t=3d24e976e82f401ad16a81cf0dc1fa62'], ['pl-praca', '/praca/'], ['ru-praca', '/ru/rabota/'], ['pl-privacy', '/polityka-prywatnosci/'],
]
const OVERFLOW = [
  '/', '/en/', '/ru/', '/cennik/', '/en/prices/', '/ru/ceny/', '/cennik/oswietlenie/', '/elektryk-warszawa/', '/hydraulik-warszawa/', '/zlota-raczka-warszawa/', '/remont-warszawa/', '/malowanie-warszawa/',
  '/en/electrician-warsaw/', '/ru/elektrik-varshava/', '/ru/pokraska-sten-varshava/', '/elektryk-warszawa/mokotow/', '/zlota-raczka-konstancin-jeziorna/', '/obszar-dzialania/', '/ru/rayony/',
  '/status/', '/ru/status/', '/zgloszenie/', '/praca/', '/en/careers/', '/ru/rabota/', '/polityka-prywatnosci/', '/ru/konfidencialnost/', '/regulamin/', '/en/terms/', '/nie-ma-takiej/',
]

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--hide-scrollbars'] })
const errors = []
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${page.url()}: console: ${m.text()}`) })
  // consent decided → no banner in screenshots
  await page.evaluateOnNewDocument(() => localStorage.setItem('mk.consent', JSON.stringify({ v: 1, analytics: false, marketing: false, at: Date.now() })))

  const settle = async () => {
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) }
      window.scrollTo(0, 0)
      await new Promise((r) => setTimeout(r, 400))
    })
  }
  for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: tag === 'm' ? 2 : 1 })
    for (const [name, path] of SHOTS) {
      await page.goto(BASE + path, { waitUntil: 'networkidle2', timeout: 45000 })
      await settle()
      await page.screenshot({ path: `${OUT}/${name}-${tag}.png`, fullPage: true })
      await page.screenshot({ path: `${OUT}/${name}-${tag}-fold.png` })
    }
  }
  await page.setViewport({ width: 375, height: 800, deviceScaleFactor: 1 })
  const over = []
  for (const path of OVERFLOW) {
    await page.goto(BASE + path, { waitUntil: 'networkidle2', timeout: 45000 })
    const r = await page.evaluate(() => {
      const sw = document.documentElement.scrollWidth
      const wide = [...document.querySelectorAll('body *')].filter((el) => { const b = el.getBoundingClientRect(); return b.right > innerWidth + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('.tcards,.pjump,.days,.eform__chips,.seg,.ftr__stripes,.est__stripes,.nf__stripes') }).slice(0, 5).map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`)
      return { sw, wide }
    })
    if (r.sw > 375 || r.wide.length) over.push(`${path}: scrollWidth=${r.sw} ${r.wide.join(', ')}`)
  }
  console.log(over.length ? `OVERFLOW:\n${over.join('\n')}` : 'overflow: none at 375px')
} finally {
  await browser.close()
}
console.log(errors.length ? `JS ERRORS:\n${[...new Set(errors)].join('\n')}` : 'js errors: none')
