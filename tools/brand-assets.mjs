// Brand raster assets from the SVG logos: e-mail logos, favicons, PWA icons.
import sharp from 'sharp'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'

mkdirSync('public/email', { recursive: true })
mkdirSync('public/icons', { recursive: true })
const svg = (f) => readFileSync(`public/brand/${f}`)

// e-mail: Primary-Kobalt ~600px wide (transparent), Monogram-Kobalt ~192px
await sharp(svg('Primary-Kobalt.svg'), { density: 300 }).resize({ width: 600 }).png({ compressionLevel: 9 }).toFile('public/email/logo.png')
await sharp(svg('Primary-White.svg'), { density: 300 }).resize({ width: 600 }).png({ compressionLevel: 9 }).toFile('public/email/logo-white.png')
await sharp(svg('Monogram-Kobalt.svg'), { density: 600 }).resize({ width: 192 }).png({ compressionLevel: 9 }).toFile('public/email/monogram.png')

// monogram path (viewBox 0 0 128 96), centred on a square tile
const M = '<path d="M0 25L25 0L64 39L103 0H128V96H99V42L64 77L25 38V96H0Z"/><path d="M0 0H17L0 17Z"/>'
const tile = ({ size, bg, fg, pad, radius = 0 }) => {
  const inner = size - pad * 2
  const s = inner / 128
  const y = (size - 96 * s) / 2
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${bg ? `<rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/>` : ''}<g transform="translate(${pad} ${y}) scale(${s})" fill="${fg}">${M}</g></svg>`)
}
// favicon.svg — monogram on Kobalt rounded tile (readable at 16px)
writeFileSync('public/favicon.svg', tile({ size: 64, bg: '#124BF2', fg: '#F3F1EB', pad: 12, radius: 14 }).toString())
await sharp(tile({ size: 32, bg: '#124BF2', fg: '#F3F1EB', pad: 5, radius: 7 })).png().toFile('public/icons/favicon-32.png')
await sharp(tile({ size: 180, bg: '#124BF2', fg: '#F3F1EB', pad: 34 })).png().toFile('public/icons/apple-touch-icon.png')
await sharp(tile({ size: 192, bg: '#124BF2', fg: '#F3F1EB', pad: 36, radius: 40 })).png().toFile('public/icons/icon-192.png')
await sharp(tile({ size: 512, bg: '#124BF2', fg: '#F3F1EB', pad: 96, radius: 108 })).png().toFile('public/icons/icon-512.png')
await sharp(tile({ size: 512, bg: '#124BF2', fg: '#F3F1EB', pad: 130 })).png().toFile('public/icons/maskable-512.png')
// favicon.ico (PNG-in-ICO, 32px) for old crawlers asking /favicon.ico
const png32 = readFileSync('public/icons/favicon-32.png')
const head = Buffer.alloc(22)
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4)
head.writeUInt8(32, 6); head.writeUInt8(32, 7); head.writeUInt8(0, 8); head.writeUInt8(0, 9)
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(png32.length, 14); head.writeUInt32LE(22, 18)
writeFileSync('public/favicon.ico', Buffer.concat([head, png32]))

writeFileSync('public/manifest.webmanifest', JSON.stringify({
  name: 'Maksikon — naprawy i montaż z dojazdem',
  short_name: 'Maksikon',
  description: 'Elektryk, hydraulik i złota rączka z dojazdem w Warszawie i okolicach.',
  lang: 'pl', start_url: '/', scope: '/', display: 'standalone',
  background_color: '#F3F1EB', theme_color: '#124BF2',
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2))
console.log('brand assets ok')
