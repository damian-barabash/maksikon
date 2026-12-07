// Build-time data: public_site() + public_masters() → src/data/*.json
// The publishable key is public by design (RLS + SECURITY DEFINER RPCs guard the data).
// On network failure the committed copies stay in place, so the build also works offline.
import { writeFileSync, existsSync } from 'node:fs'

const URL = process.env.VITE_SUPABASE_URL || 'https://kswamdauixlrsnkwbaoz.supabase.co'
const KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_wOCW6OwwjGJrkbXXLRStuA_hgniLM_t'

async function rpc(name) {
  const r = await fetch(`${URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(15000),
  })
  if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`)
  return r.json()
}

for (const [name, file, check] of [
  ['public_site', 'src/data/site.json', (d) => d && Array.isArray(d.categories) && d.categories.length > 0],
  ['public_masters', 'src/data/masters.json', (d) => Array.isArray(d)],
]) {
  try {
    const data = await rpc(name)
    if (!check(data)) throw new Error('unexpected shape')
    writeFileSync(file, JSON.stringify(data, null, 1) + '\n')
    console.log(`fetch-data: ${name} → ${file}`)
  } catch (e) {
    if (!existsSync(file)) throw e
    console.warn(`fetch-data: ${name} failed (${e.message}) — using committed ${file}`)
  }
}
