import { Link } from 'react-router-dom'
import { Crumbs } from '../components/page-bits'
import Seo from '../components/Seo'
import { termsText } from '../components/PriceTerms'
import { openCookieSettings } from '../components/Cookies'
import { Btn } from '../components/ui'
import { SITE_URL } from '../config'
import en from '../content/legal/en'
import pl from '../content/legal/pl'
import ru from '../content/legal/ru'
import type { DocKey, LegalCtx } from '../content/legal/types'
import { SITE } from '../data/site'
import { useT } from '../i18n'
import { money } from '../lib/format'
import { P } from '../lib/paths'
import { crumbsNode } from '../lib/schema'
import { useLive } from '../lib/site-context'

const DOCS = { pl, en, ru }
const ORDER: DocKey[] = ['privacy', 'cookies', 'terms', 'candidates']

export default function Legal({ doc }: { doc: DocKey }) {
  const t = useT()
  const l = t.code
  const live = useLive()
  const co = SITE.company
  const ctx: LegalCtx = {
    name: co.name,
    addr: `${co.street}, ${co.postal} ${co.city}`,
    nip: co.nip,
    regon: co.regon,
    email: live.email,
    phone: live.phone,
    site: SITE_URL.replace(/^https?:\/\//, ''),
    fee: money(live.terms.travel_max, l),
    terms: termsText(t, live.terms),
    path: { privacy: P.privacy[l], cookies: P.cookies[l], terms: P.terms[l], candidates: P.candidates[l], status: P.status[l] },
  }
  const all = DOCS[l](ctx)
  const d = all[doc]
  const path = P[doc][l]
  const crumbs = [{ name: t.landing.crumbsHome, path: P.home[l] }, { name: d.title, path }]
  return (
    <>
      <Seo title={`${d.title} | Maksikon`} description={d.metaDesc} path={path} jsonld={[crumbsNode(crumbs), { '@type': 'WebPage', '@id': `${SITE_URL}${path}`, name: d.title, dateModified: '2026-12-07', inLanguage: l }]} />
      <article className="section section--first legal">
        <div className="wrap legal__grid">
          <div className="legal__main">
            <Crumbs items={crumbs} />
            <h1 className="h1">{d.title}</h1>
            <p className="legal__upd">{l === 'pl' ? 'Obowiązuje od' : l === 'ru' ? 'Действует с' : 'Effective from'}: {d.updated}</p>
            {d.lead && <p className="lead">{d.lead}</p>}
            {doc === 'cookies' && (
              <p className="legal__btn"><Btn variant="dark" onClick={openCookieSettings}>{t.footer.cookieSettings}</Btn></p>
            )}
            <div className="prose legal__body">
              {d.sections.map((s, i) => (
                <section key={i} id={`s${i + 1}`}>
                  <h2>{s.h}</h2>
                  {s.body.map((b, j) => (typeof b === 'string' ? <p key={j}>{b}</p> : <ul key={j}>{b.ul.map((x) => <li key={x}>{x}</li>)}</ul>))}
                </section>
              ))}
            </div>
          </div>
          <aside className="legal__aside">
            <nav className="legal__toc" aria-label={d.title}>
              <ol>
                {d.sections.map((s, i) => <li key={i}><a href={`#s${i + 1}`}>{s.h.replace(/^(§?\d+\.)\s*/, '')}</a></li>)}
              </ol>
            </nav>
            <ul className="legal__docs">
              {ORDER.filter((k) => k !== doc).map((k) => (
                <li key={k}><Link className="opt" to={P[k][l]}>{all[k].title}</Link></li>
              ))}
            </ul>
          </aside>
        </div>
      </article>
    </>
  )
}
