import { Link } from 'react-router-dom'
import { PriceTable, SplitPage } from '../components/page-bits'
import Seo from '../components/Seo'
import { IArrow, TRADE_ICON } from '../components/icons'
import { SITE_URL } from '../config'
import { CATEGORIES, minPrice, tr } from '../data/site'
import { useT } from '../i18n'
import { money } from '../lib/format'
import { catPath, LP, P, type Landing } from '../lib/paths'
import { crumbsNode, offerCatalog } from '../lib/schema'
import { useLive } from '../lib/site-context'

export default function Category({ slug }: { slug: string }) {
  const t = useT()
  const l = t.code
  const live = useLive()
  const cat = CATEGORIES.find((c) => c.slug === slug)!
  const name = tr(cat.name, l)
  const from = minPrice([cat])
  const landing: Landing = cat.slug === 'malowanie' ? 'malowanie' : cat.trade
  const path = catPath(l, slug)
  const crumbs = [
    { name: t.landing.crumbsHome, path: P.home[l] },
    { name: t.prices.title, path: P.prices[l] },
    { name, path },
  ]
  const sameTrade = CATEGORIES.filter((c) => c.slug !== slug && c.trade === cat.trade)
  const others = CATEGORIES.filter((c) => c.trade !== cat.trade)
  const Ico = TRADE_ICON[landing]
  const desc = tr(cat.description, l)
  return (
    <>
      <Seo
        title={`${t.prices.catMetaTitle(name)} | Maksikon`}
        description={t.prices.catMetaDesc(name, from != null ? money(from, l) : '—')}
        path={path}
        image={landing === 'malowanie' ? 'remont' : landing}
        jsonld={[
          crumbsNode(crumbs),
          { '@type': 'Service', '@id': `${SITE_URL}${path}#service`, name, serviceType: name, url: `${SITE_URL}${path}`, provider: { '@id': `${SITE_URL}/#business` }, areaServed: { '@type': 'City', name: 'Warszawa' }, hasOfferCatalog: offerCatalog(name, [cat], l) },
        ]}
      />
      <SplitPage crumbs={crumbs} title={name} lead={desc || t.prices.catLead}>
        <div className="plist">
          <PriceTable cat={cat} headingLevel={false} />
        </div>
        <p className="pnotes__travel">{t.prices.travel(money(live.travel_fee ?? 50, l))}</p>

        <Link to={LP[landing][l]} className="tradelink">
          <span className="tradelink__ico"><Ico size={22} /></span>
          <span className="tradelink__txt">
            <b>{t.trades[landing]}</b>
            <span>{t.tradeShort[landing]}</span>
          </span>
          <IArrow size={20} />
        </Link>

        <h2 className="h3 cats__h">{t.prices.other}</h2>
        <ul className="cats cats--2">
          {[...sameTrade, ...others].map((c) => {
            const f = minPrice([c])
            return (
              <li key={c.slug}>
                <Link to={catPath(l, c.slug)} className="cat">
                  <span>{tr(c.name, l)}</span>
                  {f != null && <span className="cat__from">{t.services.from} {money(f, l)}</span>}
                </Link>
              </li>
            )
          })}
        </ul>
      </SplitPage>
    </>
  )
}
