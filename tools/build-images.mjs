// assets/photos/*.jpg (originals, not in git) -> public/img/<name>-<w>.webp (toned to the brand) + src/data/images.json
import sharp from 'sharp'
import { readdirSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs'
import { join, basename } from 'node:path'

const SRC = 'assets/photos', OUT = 'public/img'
const WIDTHS = [480, 800, 1200, 1600]
mkdirSync(OUT, { recursive: true })
const manifest = {}
for (const f of readdirSync(SRC).filter((f) => f.endsWith('.jpg')).sort()) {
  const name = basename(f, '.jpg')
  const src = join(SRC, f)
  const meta = await sharp(src).metadata()
  const widths = WIDTHS.filter((w) => w <= meta.width)
  manifest[name] = { w: meta.width, h: meta.height, sizes: widths }
  for (const w of widths) {
    const out = join(OUT, `${name}-${w}.webp`)
    if (existsSync(out) && statSync(out).mtimeMs > statSync(src).mtimeMs) continue
    const { data, info } = await sharp(src).resize(w).toBuffer({ resolveWithObject: true })
    // brand grade: a bit less saturation, cool cobalt veil in the shadows, gentle contrast
    const veil = await sharp({ create: { width: info.width, height: info.height, channels: 4, background: { r: 18, g: 75, b: 242, alpha: 0.10 } } }).png().toBuffer()
    await sharp(data)
      .modulate({ saturation: 0.82, brightness: 1.0 })
      .linear(1.04, -4)
      .composite([{ input: veil, blend: 'soft-light' }])
      .webp({ quality: 74, effort: 5 })
      .toFile(out)
  }
}
writeFileSync('src/data/images.json', JSON.stringify(manifest, null, 1))
console.log('images:', Object.keys(manifest).length, 'photos')
