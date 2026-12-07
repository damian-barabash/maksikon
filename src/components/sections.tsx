import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import mastersBuild from '../data/masters.json'
import { CATEGORIES, catsOf, minPrice, SUBURBS, tr, WARSAW, type Trade } from '../data/site'
import { useT } from '../i18n'
import { rpc } from '../lib/api'
import { money } from '../lib/format'
import { AREA_TRADES, areaPath, catPath, LP, P, type AreaTrade, type Landing } from '../lib/paths'
import { useLive } from '../lib/site-context'
import type { QA } from '../content/faq'
import { Flag } from './Flags'
import { IArrow, IChat, IClock, IRoute, IShield, IStar, ITag, IUser, TRADE_ICON } from './icons'
import { Accordion, Photo, SectionHead, spring, tap } from './ui'

export const TRADE_PHOTO: Record<Landing, string> = {
  elektryk: 'elektryk-gniazdka',
  hydraulik: 'hydraulik-rury',
  'zlota-raczka': 'raczka-mlotek',
  remont: 'malowanie-pokoj',
  malowanie: 'malowanie-malarz',
}

// ───────────────────────── how it works ─────────────────────────
export function HowItWorks() {
  const t = useT()
  return (
    <section className="section" aria-labelledby="how-h">
      <div className="wrap">
        <SectionHead id="how-h" title={t.how.title} />
        <ol className="how">
          {t.how.steps.map((s, i) => (
            <li key={i} className="how__step">
              <span className="how__n" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="h3">{s.t}</h3>
                <p>{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// ───────────────────────── services ─────────────────────────
export function Services({ trades = ['elektryk', 'hydraulik', 'zlota-raczka', 'remont'] as Landing[], title, showCats = true }: { trades?: Landing[]; title?: string; showCats?: boolean }) {
  const t = useT()
  const l = t.code
  return (
    <section className="section" aria-labelledby="svc-h">
      <div className="wrap">
        <SectionHead id="svc-h" title={title ?? t.services.title} lead={t.services.lead} action={<Link className="more" to={P.prices[l]}>{t.services.all} <IArrow size={18} /></Link>} />
        <ul className="tcards">
          {trades.map((k) => {
            const cats = k === 'malowanie' ? CATEGORIES.filter((c) => c.slug === 'malowanie') : catsOf(k as Trade)
            const from = minPrice(cats)
            const Ico = TRADE_ICON[k]
            return (
              <motion.li key={k} className="tcard" whileTap={{ scale: 0.98 }} transition={spring}>
                <Link to={LP[k][l]} className="tcard__link">
                  <Photo name={TRADE_PHOTO[k]} alt="" sizes="(min-width: 1100px) 25vw, (min-width: 720px) 45vw, 80vw" className="tcard__img" />
                  {from != null && <span className="tcard__price">{t.services.from} {money(from, l)}</span>}
                  <span className="tcard__body">
                    <span className="tcard__ico"><Ico size={20} /></span>
                    <span className="tcard__title">{t.trades[k]}</span>
                    <span className="tcard__desc">{t.tradeShort[k]}</span>
                  </span>
                </Link>
              </motion.li>
            )
          })}
        </ul>
        {showCats && (
          <>
            <h3 className="h3 cats__h">{t.services.categories}</h3>
            <ul className="cats">
              {CATEGORIES.map((c) => {
                const from = minPrice([c])
                return (
                  <li key={c.slug}>
                    <motion.div whileTap={tap}>
                      <Link to={catPath(l, c.slug)} className="cat">
                        <span>{tr(c.name, l)}</span>
                        {from != null && <span className="cat__from">{t.services.from} {money(from, l)}</span>}
                      </Link>
                    </motion.div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}

// ───────────────────────── why us ─────────────────────────
const WHY_ICONS = [ITag, IRoute, IClock, IShield, IUser, IChat]
export function WhyUs() {
  const t = useT()
  const live = useLive()
  return (
    <section className="section section--paper2" aria-labelledby="why-h">
      <div className="wrap">
        <SectionHead id="why-h" title={t.why.title} />
        <ul className="why">
          {t.why.items.map((it, i) => {
            const Ico = WHY_ICONS[i] ?? IShield
            const d = typeof it.d === 'function' ? it.d(money(live.travel_fee ?? 50, t.code)) : it.d
            return (
              <li key={i} className="why__item">
                <span className="why__ico"><Ico size={24} /></span>
                <h3 className="h3">{it.t}</h3>
                <p>{d}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

// ───────────────────────── masters ─────────────────────────
export type PublicMaster = {
  id: string
  name: string
  avatar: string | null
  title: Record<string, string> | string | null
  bio: Record<string, string> | string | null
  trades: string[]
  qualifications: string[]
  experience_years: number | null
  languages: string[]
  rating_avg: number | null
  rating_count: number
  jobs_done: number
  reviews: { rating: number; comment: string; author: string | null; at: string }[]
}
const l10n = (v: PublicMaster['title'], l: string) => (!v ? '' : typeof v === 'string' ? v : v[l] || v.pl || '')

/** Renders ONLY when there are published, verified masters (public_masters). Never ships mock data. */
export function Masters() {
  const t = useT()
  const [list, setList] = useState<PublicMaster[]>(mastersBuild as PublicMaster[])
  useEffect(() => {
    if (import.meta.env.DEV && new URLSearchParams(location.search).get('mock') === 'masters') {
      import('../dev/mock-masters').then((m) => setList(m.MOCK_MASTERS))
      return
    }
    const c = new AbortController()
    rpc<PublicMaster[]>('public_masters', {}, c.signal).then((d) => Array.isArray(d) && setList(d)).catch(() => {})
    return () => c.abort()
  }, [])
  if (!list.length) return null
  return (
    <section className="section" aria-labelledby="masters-h">
      <div className="wrap">
        <SectionHead id="masters-h" title={t.masters.title} lead={t.masters.lead} />
        <ul className="masters">
          {list.map((m) => <MasterCard key={m.id} m={m} />)}
        </ul>
      </div>
    </section>
  )
}

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="stars__s">
          <IStar size={size} filled={false} />
          <span className="stars__fill" style={{ width: `${Math.max(0, Math.min(1, value - i + 1)) * 100}%` }}><IStar size={size} /></span>
        </span>
      ))}
    </span>
  )
}

function MasterCard({ m }: { m: PublicMaster }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const r = m.rating_avg != null && m.rating_count > 0 ? m.rating_avg.toFixed(1).replace('.', t.code === 'en' ? '.' : ',') : null
  return (
    <li className="master">
      <div className="master__photo">
        {m.avatar ? <img src={m.avatar} alt={m.name} width="320" height="320" loading="lazy" /> : <span className="master__ph">{m.name.slice(0, 1)}</span>}
        {r && (
          <span className="master__rating" aria-label={t.masters.rating(r)}>
            <IStar size={14} /> {r}
          </span>
        )}
      </div>
      <div className="master__body">
        <h3 className="h3">{m.name}</h3>
        {l10n(m.title, t.code) && <p className="master__title">{l10n(m.title, t.code)}</p>}
        <div className="master__meta">
          {r ? (
            <span className="master__stars"><Stars value={m.rating_avg!} /> <span>{t.masters.reviews(m.rating_count)}</span></span>
          ) : (
            <span className="badge">{t.masters.newbie}</span>
          )}
        </div>
        <ul className="master__facts">
          {m.experience_years != null && m.experience_years > 0 && <li>{t.masters.years(m.experience_years)}</li>}
          {m.jobs_done > 0 && <li>{t.masters.jobs(m.jobs_done)}</li>}
        </ul>
        {m.trades.length > 0 && (
          <p className="master__trades">{m.trades.map((x) => t.trades[x] ?? x).join(' · ')}</p>
        )}
        {m.qualifications.length > 0 && (
          <div className="master__row">
            <span className="master__k">{t.masters.quals}</span>
            <ul className="tags">{m.qualifications.map((q) => <li key={q} className="tag">{q}</li>)}</ul>
          </div>
        )}
        {m.languages.length > 0 && (
          <div className="master__row">
            <span className="master__k">{t.masters.langs}</span>
            <span className="flags">{m.languages.map((x) => <Flag key={x} lang={x} ui={t.code} />)}</span>
          </div>
        )}
        {l10n(m.bio, t.code) && <p className="master__bio">{l10n(m.bio, t.code)}</p>}
        {m.reviews.length > 0 && (
          <>
            <motion.button whileTap={tap} className="linkbtn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
              {open ? t.masters.hideReviews : `${t.masters.showReviews} (${m.reviews.length})`}
            </motion.button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.ul className="reviews" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.26 }}>
                  {m.reviews.map((rv, i) => (
                    <li key={i} className="review">
                      <Stars value={rv.rating} size={14} />
                      <p>„{rv.comment}”</p>
                      {rv.author && <span>— {rv.author}</span>}
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </li>
  )
}

// ───────────────────────── FAQ ─────────────────────────
export function Faq({ items, title, id = 'faq' }: { items: QA[]; title?: string; id?: string }) {
  const t = useT()
  return (
    <section className="section" aria-labelledby={`${id}-h`}>
      <div className="wrap wrap--narrow">
        <SectionHead id={`${id}-h`} title={title ?? t.faq.title} />
        <Accordion id={id} items={items} />
      </div>
    </section>
  )
}

// ───────────────────────── area served ─────────────────────────
export function AreaServed({ trade: initial = 'elektryk' }: { trade?: AreaTrade }) {
  const t = useT()
  const [trade, setTrade] = useState<AreaTrade>(initial)
  const pl = t.code === 'pl'
  return (
    <section className="section section--paper2" aria-labelledby="area-h">
      <div className="wrap">
        <SectionHead id="area-h" title={t.area.title} lead={t.area.lead} action={<Link className="more" to={P.areas[t.code]}>{t.area.all} <IArrow size={18} /></Link>} />
        {pl && (
          <div className="seg seg--tabs" role="tablist" aria-label={t.area.pick}>
            {AREA_TRADES.map((k) => (
              <motion.button key={k} role="tab" aria-selected={trade === k} whileTap={tap} className={`seg__btn ${trade === k ? 'is-on' : ''}`} onClick={() => setTrade(k)}>
                {trade === k && <motion.span layoutId="area-pill" className="seg__pill" transition={spring} />}
                <span>{t.trades[k]}</span>
              </motion.button>
            ))}
          </div>
        )}
        <div className="area">
          <div>
            <h3 className="h3">{t.area.warsaw}</h3>
            <ul className="achips">
              {WARSAW?.districts.map((d) => (
                <li key={d.slug}>
                  {pl ? <Link className="achip" to={areaPath(trade, { slug: d.slug, city: 'warszawa' })}>{d.name}</Link> : <span className="achip achip--static">{d.name}</span>}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="h3">{t.area.suburbs}</h3>
            <ul className="achips">
              {SUBURBS.map((c) => (
                <li key={c.slug}>
                  {pl ? <Link className="achip" to={areaPath(trade, { slug: c.slug, city: c.slug })}>{c.name}</Link> : <span className="achip achip--static">{c.name}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
