import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { SITE, type SiteData } from '../data/site'
import { rpc } from './api'
import { store } from './storage'

/** Contacts / office hours: build-time values first, refreshed at runtime (admin may change them any time). */
type Live = Pick<SiteData, 'phone' | 'email' | 'office_hours' | 'callback_minutes' | 'travel_fee'>
const initial: Live = { phone: SITE.phone, email: SITE.email, office_hours: SITE.office_hours, callback_minutes: SITE.callback_minutes, travel_fee: SITE.travel_fee }
const Ctx = createContext<Live>(initial)
export const useLive = () => useContext(Ctx)

export function LiveProvider({ children }: { children: ReactNode }) {
  const [live, setLive] = useState<Live>(initial)
  useEffect(() => {
    const cached = store.get<{ at: number; v: Live }>('mk.live', true)
    if (cached && Date.now() - cached.at < 10 * 60e3) {
      setLive(cached.v)
      return
    }
    const ctl = new AbortController()
    // after first paint / idle — never competes with the LCP
    const t = setTimeout(() => {
      rpc<SiteData>('public_site', {}, ctl.signal)
        .then((d) => {
          const v: Live = { phone: d.phone, email: d.email, office_hours: d.office_hours, callback_minutes: d.callback_minutes, travel_fee: d.travel_fee }
          store.set('mk.live', { at: Date.now(), v }, true)
          setLive(v)
        })
        .catch(() => {})
    }, 1800)
    return () => {
      clearTimeout(t)
      ctl.abort()
    }
  }, [])
  return <Ctx.Provider value={live}>{children}</Ctx.Provider>
}

export const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`
