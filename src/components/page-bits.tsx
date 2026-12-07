import { motion } from 'motion/react'
import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { serviceByCode, tr, type Category } from '../data/site'
import { useT } from '../i18n'
import { priceLabel } from '../lib/format'
import type { Job } from '../content/landings'
import { useReport } from './Layout'
import EstimateForm from './EstimateForm'
import { IChevron, IInfo } from './icons'
import { tap } from './ui'

export type Crumb = { name: string; path: string }

export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map((c, i) => (
        <Fragment key={c.path}>
          {i > 0 && <IChevron size={14} />}
          {i < items.length - 1 ? <Link to={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
        </Fragment>
      ))}
    </nav>
  )
}

/** One category as a price list (DB prices, unit, extra note). */
export function PriceTable({ cat, filter, headingLevel = 'h2', link }: { cat: Category; filter?: (name: string) => boolean; headingLevel?: 'h2' | 'h3' | false; link?: ReactNode }) {
  const t = useT()
  const l = t.code
  const rows = cat.services.filter((s) => !filter || filter(tr(s.name, l)))
  if (!rows.length) return null
  const H = headingLevel || null
  return (
    <section className="ptable" aria-label={tr(cat.name, l)}>
      {H && (
        <div className="ptable__head">
          <H className="h3">{tr(cat.name, l)}</H>
          {link}
        </div>
      )}
      <ul className="ptable__rows">
        {rows.map((s) => {
          const note = tr(s.extra_note, l)
          return (
            <li key={s.code} className="ptable__row">
              <span className="ptable__name">
                {tr(s.name, l)}
                {note && <small className="ptable__note">{note}</small>}
              </span>
              <span className="ptable__price">{priceLabel(s, l)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Typical jobs with the DB price and a "Wyceń" button that drops the job into the form. */
export function Jobs({ jobs, title }: { jobs: Job[]; title: string }) {
  const t = useT()
  const l = t.code
  const report = useReport()
  return (
    <section className="section" aria-labelledby="jobs-h">
      <div className="wrap">
        <h2 className="h2 jobs__title" id="jobs-h">{title}</h2>
        <ul className="jobs">
          {jobs.map((j) => {
            const s = serviceByCode.get(j.code)
            return (
              <li key={j.code + j.t} className="job">
                <div className="job__main">
                  <h3 className="job__t">{j.t}</h3>
                  {j.d && <p className="job__d">{j.d}</p>}
                </div>
                <div className="job__end">
                  {s && <span className="job__price">{priceLabel(s, l)}</span>}
                  <motion.button type="button" whileTap={tap} className="job__btn" onClick={() => report(j.t)}>
                    {t.landing.quote}
                  </motion.button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function Tip({ t: title, d }: { t: string; d: string }) {
  const t = useT()
  return (
    <aside className="tip">
      <span className="tip__ico"><IInfo size={22} /></span>
      <div>
        <p className="tip__k">{t.landing.tip}</p>
        <p className="tip__t">{title}</p>
        <p className="tip__d">{d}</p>
      </div>
    </aside>
  )
}

/** Page header (no photo) + main column + sticky form card. */
export function SplitPage({ crumbs, title, lead, children, formTitle, chips }: { crumbs: Crumb[]; title: string; lead?: ReactNode; children: ReactNode; formTitle?: string; chips?: string[] }) {
  return (
    <section className="split">
      <div className="wrap split__grid">
        <div className="split__main">
          <Crumbs items={crumbs} />
          <h1 className="h1 split__h">{title}</h1>
          {lead && <p className="lead split__lead">{lead}</p>}
          {children}
        </div>
        <aside className="split__aside">
          <div className="card card--form">
            <EstimateForm title={formTitle} chips={chips} />
          </div>
        </aside>
      </div>
    </section>
  )
}
