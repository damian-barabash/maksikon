import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Crumbs, PriceTable } from '../components/page-bits'
import EstimateForm from '../components/EstimateForm'
import Seo from '../components/Seo'
import { IArrow, IClose, IInfo, ISearch } from '../components/icons'
import { tap } from '../components/ui'
import { CATEGORIES, tr } from '../data/site'
import { useT } from '../i18n'
import { money } from '../lib/format'
import { catPath, P } from '../lib/paths'
import { crumbsNode, offerCatalog } from '../lib/schema'
import { useLive } from '../lib/site-context'
import { SITE_URL } from '../config'

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l')

export default function Prices() {
  const t = useT()
  const l = t.code
  const live = useLive()
  const [q, setQ] = useState('')
  const n = CATEGORIES.reduce((a, c) => a + c.services.length, 0)
  const words = fold(q).split(/\s+/).filter(Boolean)
  const match = useMemo(() => (words.length ? (name: string) => words.every((w) => fold(name).includes(w)) : undefined), [q]) // eslint-disable-line react-hooks/exhaustive-deps
  const shown = CATEGORIES.filter((c) => !match || c.services.some((s) => match(tr(s.name, l))))
  const crumbs = [{ name: t.landing.crumbsHome, path: P.home[l] }, { name: t.prices.title, path: P.prices[l] }]
  return (
    <>
      <Seo
        title={`${t.prices.metaTitle} | Maksikon`}
        description={t.prices.metaDesc(n)}
        path={P.prices[l]}
        jsonld={[crumbsNode(crumbs), { ...offerCatalog(t.prices.title, CATEGORIES, l, 200), '@id': `${SITE_URL}${P.prices[l]}#catalog` }]}
      />
      <section className="split">
        <div className="wrap split__grid">
          <div className="split__main">
            <Crumbs items={crumbs} />
            <h1 className="h1 split__h">{t.prices.title}</h1>
            <p className="lead split__lead">{t.prices.lead}</p>

            <div className="psearch">
              <label className="sr-only" htmlFor="psearch">{t.prices.search}</label>
              <div className="input input--search">
                <span className="input__prefix"><ISearch size={20} /></span>
                <input id="psearch" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.prices.searchPh} autoComplete="off" enterKeyHint="search" />
                <AnimatePresence>
                  {q && (
                    <motion.button type="button" className="input__clear" aria-label={t.common.clear} onClick={() => setQ('')} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} whileTap={tap}>
                      <IClose size={18} />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
              <p className="psearch__count" aria-live="polite">{t.prices.count(shown.reduce((a, c) => a + c.services.filter((s) => !match || match(tr(s.name, l))).length, 0))}</p>
            </div>

            <nav className="pjump" aria-label={t.services.categories}>
              {CATEGORIES.map((c) => (
                <Link key={c.slug} to={catPath(l, c.slug)} className="achip">{tr(c.name, l)}</Link>
              ))}
            </nav>

            <div className="plist">
              <AnimatePresence initial={false}>
                {shown.map((c) => (
                  <motion.div key={c.slug} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                    <PriceTable cat={c} filter={match} link={<Link className="more" to={catPath(l, c.slug)}>{t.prices.seeCategory} <IArrow size={16} /></Link>} />
                  </motion.div>
                ))}
              </AnimatePresence>
              {!shown.length && <p className="empty">{t.prices.noResults}</p>}
            </div>

            <div className="pnotes">
              <p className="pnotes__travel"><IInfo size={20} /> {t.prices.travel(money(live.travel_fee ?? 50, l))}</p>
              <ul>{t.prices.notes.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </div>
          <aside className="split__aside">
            <div className="card card--form">
              <EstimateForm />
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
