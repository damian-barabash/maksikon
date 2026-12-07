import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useT } from '../i18n'
import { P } from '../lib/paths'
import { store } from '../lib/storage'
import { Btn, spring, useToast } from './ui'

type Consent = { v: 1; analytics: boolean; marketing: boolean; at: string }
const KEY = 'mk.consent'
const EVT = 'mk:cookies'
export const openCookieSettings = () => window.dispatchEvent(new Event(EVT))

declare global {
  interface Window { gtag?: (...a: unknown[]) => void; dataLayer?: unknown[] }
}
function apply(c: Consent) {
  window.gtag?.('consent', 'update', {
    analytics_storage: c.analytics ? 'granted' : 'denied',
    ad_storage: c.marketing ? 'granted' : 'denied',
    ad_user_data: c.marketing ? 'granted' : 'denied',
    ad_personalization: c.marketing ? 'granted' : 'denied',
  })
  window.dataLayer?.push({ event: 'consent_update', analytics: c.analytics, marketing: c.marketing })
}

/** Cookie banner with categories; Consent Mode v2 defaults are set inline in index.html (denied). */
export function CookieBanner() {
  const t = useT()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [details, setDetails] = useState(false)
  const [a, setA] = useState(false)
  const [m, setM] = useState(false)
  useEffect(() => {
    const c = store.get<Consent>(KEY)
    if (!c || c.v !== 1) {
      const id = setTimeout(() => setOpen(true), 900) // don't fight the first paint
      return () => clearTimeout(id)
    }
    setA(c.analytics)
    setM(c.marketing)
  }, [])
  useEffect(() => {
    const on = () => { setDetails(true); setOpen(true) }
    window.addEventListener(EVT, on)
    return () => window.removeEventListener(EVT, on)
  }, [])
  const save = (analytics: boolean, marketing: boolean) => {
    const c: Consent = { v: 1, analytics, marketing, at: new Date().toISOString() }
    store.set(KEY, c)
    apply(c)
    setA(analytics)
    setM(marketing)
    setOpen(false)
    setDetails(false)
    toast(t.cookies.saved)
  }
  const cats = t.cookies.cats
  return (
    <AnimatePresence>
      {open && (
        <motion.section className="cookie" role="dialog" aria-label={t.cookies.title} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={spring}>
          <h2 className="cookie__title">{t.cookies.title}</h2>
          <p className="cookie__text">
            {t.cookies.text} <Link to={P.cookies[t.code]}>{t.cookies.policy}</Link>
          </p>
          <AnimatePresence initial={false}>
            {details && (
              <motion.div className="cookie__cats" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                <Toggle label={cats.necessary.t} desc={cats.necessary.d} on disabled note={t.cookies.always} />
                <Toggle label={cats.analytics.t} desc={cats.analytics.d} on={a} onChange={setA} />
                <Toggle label={cats.marketing.t} desc={cats.marketing.d} on={m} onChange={setM} />
              </motion.div>
            )}
          </AnimatePresence>
          <div className="cookie__btns">
            {details ? (
              <Btn variant="dark" onClick={() => save(a, m)}>{t.cookies.save}</Btn>
            ) : (
              <Btn variant="dark" onClick={() => save(true, true)}>{t.cookies.acceptAll}</Btn>
            )}
            <Btn variant="light" onClick={() => save(false, false)}>{t.cookies.rejectAll}</Btn>
            {!details && <Btn variant="ghost" onClick={() => setDetails(true)}>{t.cookies.settings}</Btn>}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

function Toggle({ label, desc, on, onChange, disabled, note }: { label: string; desc: string; on: boolean; onChange?: (v: boolean) => void; disabled?: boolean; note?: string }) {
  return (
    <div className="tgl">
      <div>
        <b>{label}</b>
        <p>{desc}</p>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className={`tgl__sw ${on ? 'is-on' : ''}`} onClick={() => onChange?.(!on)} title={note}>
        <motion.span className="tgl__knob" layout transition={spring} />
      </button>
    </div>
  )
}
