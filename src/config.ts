export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string) || 'https://kswamdauixlrsnkwbaoz.supabase.co'
// publishable key — public by design (anon role, RLS); never put a secret/service key here
export const SUPABASE_KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string) || 'sb_publishable_wOCW6OwwjGJrkbXXLRStuA_hgniLM_t'
export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string) || 'https://maksikon.pl').replace(/\/$/, '')
export const BRAND = 'Maksikon'
