import { motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES, catsOf, minPrice, SUBURBS, tr, WARSAW, type Trade } from '../data/site'
import { useT } from '../i18n'
import { money } from '../lib/format'
import { AREA_TRADES, areaPath, catPath, LP, P, type AreaTrade, type Landing } from '../lib/paths'
import { useLive } from '../lib/site-context'
import type { QA } from '../content/faq'
import { Flag } from './Flags'
import { JobPhoto, l10n, MasterSheet, ratingText, Stars, useMasters, type PublicMaster } from './MasterProfile'
import PriceTerms from './PriceTerms'
import { IArrow, IStar } from './icons'
import { Accordion, Photo, SectionHead, tween, tap } from './ui'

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
              <span className="how__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="h3">{s.t}</h3>
              <p>{s.d}</p>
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
            return (
              <motion.li key={k} className="tcard" whileTap={tap} transition={tween}>
                <Link to={LP[k][l]} className="tcard__link">
                  <span className="tcard__media">
                    <Photo name={TRADE_PHOTO[k]} alt="" sizes="(min-width: 1100px) 25vw, (min-width: 720px) 45vw, 80vw" className="tcard__img" />
                  </span>
                  <span className="tcard__body">
                    <span className="tcard__title">{t.trades[k]} <IArrow size={18} /></span>
                    <span className="tcard__desc">{t.tradeShort[k]}</span>
                    {from != null && <span className="tcard__price">{t.services.from} {money(from, l)}</span>}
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
                    <Link to={catPath(l, c.slug)} className="cat">
                      <span>{tr(c.name, l)}</span>
                      {from != null && <span className="cat__from">{t.services.from} {money(from, l)}</span>}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        <PriceTerms className="pterms--section" />
      </div>
    </section>
  )
}

// ───────────────────────── why us ─────────────────────────
export function WhyUs() {
  const t = useT()
  const live = useLive()
  return (
    <section className="section" aria-labelledby="why-h">
      <div className="wrap">
        <div className="panel">
          <SectionHead id="why-h" title={t.why.title} />
          <ul className="why">
            {t.why.items.map((it, i) => {
              const d = typeof it.d === 'function' ? it.d(money(live.terms.travel_max, t.code)) : it.d
              return (
                <li key={i} className="why__item">
                  <span className="why__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="h3">{it.t}</h3>
                  <p>{d}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

// ───────────────────────── masters ─────────────────────────
export { Stars }
export type { PublicMaster }

/** Renders ONLY when there are published, verified masters (public_masters). Never ships mock data. */
export function Masters() {
  const t = useT()
  const list = useMasters()
  const [open, setOpen] = useState<PublicMaster | null>(null)
  if (!list.length) return null
  return (
    <section className="section" aria-labelledby="masters-h">
      <div className="wrap">
        <SectionHead id="masters-h" title={t.masters.title} lead={t.masters.lead} />
        <ul className="masters">
          {list.map((m, i) => <MasterCard key={m.id} m={m} i={i} onOpen={() => setOpen(m)} />)}
        </ul>
      </div>
      <MasterSheet m={open} onClose={() => setOpen(null)} />
    </section>
  )
}

function MasterCard({ m, i, onOpen }: { m: PublicMaster; i: number; onOpen: () => void }) {
  const t = useT()
  const r = m.rating_avg != null && m.rating_count > 0 ? ratingText(m.rating_avg, t.code) : null
  const title = l10n(m.title, t.code)
  const thumbs = (m.jobs ?? []).filter((j) => j.photos.length).slice(0, 4)
  const more = (m.jobs ?? []).filter((j) => j.photos.length).length - thumbs.length
  return (
    <motion.li className="master" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ ...tween, delay: Math.min(i, 3) * 0.06 }}>
      <motion.button type="button" className="master__open" whileTap={tap} onClick={onOpen} aria-label={t.masters.open(m.name)} aria-haspopup="dialog">
        <span className="master__photo">
          {m.avatar ? <img src={m.avatar} alt="" width="320" height="320" loading="lazy" /> : <span className="master__ph">{m.name.slice(0, 1)}</span>}
          {r && (
            <span className="master__rating" aria-label={t.masters.rating(r)}>
              <IStar size={14} /> {r}
            </span>
          )}
        </span>
        <span className="master__body">
          <span className="h3 master__name">{m.name}</span>
          {title && <span className="master__title">{title}</span>}
          <span className="master__meta">
            {r ? <span className="master__stars"><Stars value={m.rating_avg!} /> <span>{t.masters.reviews(m.rating_count)}</span></span> : <span className="badge">{t.masters.newbie}</span>}
            {m.jobs_done > 0 && <span className="master__jobs">{t.masters.jobs(m.jobs_done)}</span>}
          </span>
          {m.languages.length > 0 && (
            <span className="flags" aria-label={t.masters.langs}>{m.languages.map((x) => <Flag key={x} lang={x} ui={t.code} />)}</span>
          )}
          {thumbs.length > 0 && (
            <span className="master__thumbs" aria-hidden="true">
              {thumbs.map((j, k) => (
                <span key={k} className="master__thumb">
                  <JobPhoto path={j.photos[0]} alt="" />
                  {k === thumbs.length - 1 && more > 0 && <span className="master__thumbMore">+{more}</span>}
                </span>
              ))}
            </span>
          )}
          <span className="master__cta">{t.masters.profile} <IArrow size={16} /></span>
        </span>
      </motion.button>
    </motion.li>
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
    <section className="section" aria-labelledby="area-h">
      <div className="wrap">
        <SectionHead id="area-h" title={t.area.title} lead={t.area.lead} action={<Link className="more" to={P.areas[t.code]}>{t.area.all} <IArrow size={18} /></Link>} />
        {pl && (
          <div className="seg seg--tabs" role="tablist" aria-label={t.area.pick}>
            {AREA_TRADES.map((k) => (
              <motion.button key={k} role="tab" aria-selected={trade === k} whileTap={tap} className={`seg__btn ${trade === k ? 'is-on' : ''}`} onClick={() => setTrade(k)}>
                {trade === k && <motion.span layoutId="area-pill" className="seg__pill" transition={tween} />}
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
