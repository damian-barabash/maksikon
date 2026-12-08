import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import { Crumbs, Jobs, PriceTable, Tip } from '../components/page-bits'
import { AreaServed, Faq, HowItWorks, Services } from '../components/sections'
import Seo from '../components/Seo'
import { IArrow } from '../components/icons'
import PriceTerms from '../components/PriceTerms'
import { SectionHead } from '../components/ui'
import { SITE_URL } from '../config'
import { landingContent } from '../content/landings'
import { CATEGORIES } from '../data/site'
import { useT } from '../i18n'
import { AREA_TRADES, catPath, LANDINGS, LP, P, type AreaTrade, type Landing as L } from '../lib/paths'
import { crumbsNode, faqNode, serviceNode } from '../lib/schema'

export default function Landing({ k }: { k: L }) {
  const t = useT()
  const l = t.code
  const c = landingContent(l)[k]
  const path = LP[k][l]
  const cats = c.cats.map((s) => CATEGORIES.find((x) => x.slug === s)).filter((x): x is NonNullable<typeof x> => !!x)
  const crumbs = [{ name: t.landing.crumbsHome, path: P.home[l] }, { name: t.trades[k], path }]
  const isArea = (AREA_TRADES as readonly string[]).includes(k)
  const otherTrades = LANDINGS.filter((x) => x !== k && !(k === 'remont' && x === 'malowanie') && !(k === 'malowanie' && x === 'remont'))
  return (
    <>
      <Seo
        title={c.metaTitle}
        description={c.metaDesc}
        path={path}
        image={k === 'malowanie' ? 'remont' : k}
        jsonld={[
          ...serviceNode({ url: `${SITE_URL}${path}`, name: c.h1, serviceType: c.serviceType, trade: k, description: c.metaDesc, cats, l }),
          faqNode(c.faq),
          crumbsNode(crumbs),
        ]}
      />
      <Hero title={c.h1} lead={c.lead} photo={c.photo} photoAlt={c.photoAlt} crumbs={<Crumbs items={crumbs} />} formTitle={t.landing.formTitle} />

      <section className="section section--tight">
        <div className="wrap intro">
          <div className="intro__text prose">
            {c.intro.map((p) => <p key={p}>{p}</p>)}
          </div>
          {c.tip && <Tip t={c.tip.t} d={c.tip.d} />}
        </div>
      </section>

      <Jobs jobs={c.jobs} title={t.landing.jobsTitle} />

      <section className="section" aria-labelledby="lp-prices">
        <div className="wrap">
          <div className="panel">
          <SectionHead id="lp-prices" title={t.landing.pricesTitle} lead={t.services.lead} action={<Link className="more" to={P.prices[l]}>{t.landing.allPrices} <IArrow size={18} /></Link>} />
          <div className="plist plist--cols">
            {cats.map((cat) => (
              <PriceTable key={cat.slug} cat={cat} headingLevel="h3" link={<Link className="more" to={catPath(l, cat.slug)}>{t.prices.seeCategory} <IArrow size={16} /></Link>} />
            ))}
          </div>
          <PriceTerms />
          </div>
        </div>
      </section>

      <HowItWorks />
      <Faq items={c.faq} title={t.landing.faqTitle} />
      <Services trades={otherTrades} title={t.landing.otherTrades} showCats={false} />
      <AreaServed trade={isArea ? (k as AreaTrade) : undefined} />
    </>
  )
}
