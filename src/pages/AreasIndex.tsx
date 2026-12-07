import { Link } from 'react-router-dom'
import { Crumbs } from '../components/page-bits'
import Seo from '../components/Seo'
import { TRADE_ICON } from '../components/icons'
import { SUBURBS, WARSAW } from '../data/site'
import { useT } from '../i18n'
import { AREA_TRADES, areaPath, P } from '../lib/paths'
import { crumbsNode } from '../lib/schema'
import { useReport } from '../components/Layout'
import { Btn } from '../components/ui'

type Row = { slug: string; name: string; city: string }

export default function AreasIndex() {
  const t = useT()
  const l = t.code
  const report = useReport()
  const crumbs = [{ name: t.landing.crumbsHome, path: P.home[l] }, { name: t.areaPage.title, path: P.areas[l] }]
  const groups: { title: string; rows: Row[] }[] = [
    { title: t.area.warsaw, rows: (WARSAW?.districts ?? []).map((d) => ({ ...d, city: 'warszawa' })) },
    { title: t.area.suburbs, rows: SUBURBS.map((c) => ({ slug: c.slug, name: c.name, city: c.slug })) },
  ]
  return (
    <>
      <Seo title={`${t.areaPage.title} — Warszawa i okolice | Maksikon`} description={t.areaPage.metaDesc} path={P.areas[l]} jsonld={[crumbsNode(crumbs)]} />
      <section className="section section--first">
        <div className="wrap">
          <Crumbs items={crumbs} />
          <h1 className="h1">{t.areaPage.title}</h1>
          <p className="lead areas__lead">{t.areaPage.lead}</p>
          {groups.map((g) => (
            <div key={g.title} className="areas__group">
              <h2 className="h2">{g.title}</h2>
              <ul className="areas">
                {g.rows.map((r) => (
                  <li key={r.slug} className="areas__row">
                    <span className="areas__name">{r.name}</span>
                    {l === 'pl' && (
                      <span className="areas__links">
                        {AREA_TRADES.map((k) => {
                          const Ico = TRADE_ICON[k]
                          return (
                            <Link key={k} to={areaPath(k, r)} className="areas__link" aria-label={`${t.trades[k]} — ${r.name}`}>
                              <Ico size={16} /> {t.trades[k]}
                            </Link>
                          )
                        })}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="areas__cta">
            <p>{t.cta.title}</p>
            <Btn variant="primary" onClick={() => report()}>{t.cta.button}</Btn>
          </div>
        </div>
      </section>
    </>
  )
}
