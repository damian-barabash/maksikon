// Branded 1200×630 Open Graph images → public/og/<name>.png (run: npm run og; needs Google Chrome).
import { mkdirSync, readFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import sharp from 'sharp'

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
mkdirSync('public/og', { recursive: true })

const b64 = (p) => readFileSync(p).toString('base64')
const font = (p) => `data:font/woff2;base64,${b64(p)}`
const barlow = font('node_modules/@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-700-normal.woff2')
const barlowExt = font('node_modules/@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-ext-700-normal.woff2')
const inter = font('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')
const interExt = font('node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2')
// latin-ext holds ą ę ł ś ż … (Polish)
const EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
const logo = readFileSync('public/brand/Primary-White.svg', 'utf8')
const stripes = readFileSync('public/brand/Diagonal.svg', 'utf8')

const CARDS = [
  { name: 'home', photo: 'hero-lampa', title: 'Elektryk, hydraulik,<br>złota rączka', sub: 'Opisz usterkę — od razu zobaczysz orientacyjną cenę z dojazdem.' },
  { name: 'elektryk', photo: 'elektryk-lampa', title: 'Elektryk<br>w Warszawie', sub: 'Awarie, gniazdka, lampy, rozdzielnice. Cena od razu.' },
  { name: 'hydraulik', photo: 'hydraulik-rury', title: 'Hydraulik<br>w Warszawie', sub: 'Przecieki, odpływy, baterie, pralki. Cena od razu.' },
  { name: 'zlota-raczka', photo: 'raczka-mlotek', title: 'Złota rączka<br>w Warszawie', sub: 'Półki, karnisze, telewizor na ścianie, drzwi, meble.' },
  { name: 'remont', photo: 'malowanie-pokoj', title: 'Malowanie<br>i wykończenia', sub: 'Malowanie, gładzie, płytki, panele — ceny za m².' },
]

const html = async (c) => {
  // webp → jpeg data URL (Chrome handles webp too, but jpeg keeps the PNG encoder happy & small)
  const jpg = await sharp(`public/img/${c.photo}-1200.webp`).resize(560, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toBuffer()
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:B;src:url(${barlow}) format('woff2');font-weight:700}
@font-face{font-family:B;src:url(${barlowExt}) format('woff2');font-weight:700;unicode-range:${EXT}}
@font-face{font-family:I;src:url(${inter}) format('woff2');font-weight:100 900}
@font-face{font-family:I;src:url(${interExt}) format('woff2');font-weight:100 900;unicode-range:${EXT}}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#124BF2;color:#fff;font-family:I;display:flex;overflow:hidden}
.l{width:640px;padding:64px 56px 56px 64px;display:flex;flex-direction:column;position:relative}
.logo svg{height:58px;width:auto}
h1{font-family:B;font-weight:700;font-size:78px;line-height:.95;letter-spacing:-.5px;margin-top:auto}
p{font-size:27px;line-height:1.35;margin-top:22px;color:#e3e9ff;max-width:520px}
.tag{margin-top:30px;font-size:20px;font-weight:600;letter-spacing:.16em;color:#bcd0ff}
.r{width:560px;height:630px;position:relative;border-radius:40px 0 0 40px;overflow:hidden}
.r img{width:100%;height:100%;object-fit:cover;display:block}
.st{position:absolute;right:28px;top:28px;width:120px}
.st svg{width:100%;height:auto}
.st svg *{fill:#fff!important}
</style></head><body>
<div class="l"><div class="logo">${logo}</div><h1>${c.title}</h1><p>${c.sub}</p><div class="tag">NAPRAWY / MONTAŻ / SERWIS DOMOWY</div></div>
<div class="r"><img src="data:image/jpeg;base64,${jpg.toString('base64')}"><div class="st">${stripes}</div></div>
</body></html>`
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
try {
  const page = await browser.newPage()
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })
  for (const c of CARDS) {
    await page.setContent(await html(c), { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    const buf = await page.screenshot({ type: 'png' })
    await sharp(buf).png({ compressionLevel: 9, palette: false }).toFile(`public/og/${c.name}.png`)
    console.log('og:', c.name)
  }
} finally {
  await browser.close()
}
