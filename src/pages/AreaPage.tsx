import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import { Crumbs, Jobs, PriceTable } from '../components/page-bits'
import { Faq, HowItWorks } from '../components/sections'
import Seo from '../components/Seo'
import { IArrow, IPin, TRADE_ICON } from '../components/icons'
import { SectionHead } from '../components/ui'
import { SITE_URL } from '../config'
import { areaFaq, areaInfo, areaJobs, tradeWord } from '../content/areas'
import { landingContent } from '../content/landings'
import { catsOf, SUBURBS, WARSAW } from '../data/site'
import { useT } from '../i18n'
import { money } from '../lib/format'
import { AREA_TRADES, areaPath, catPath, LP, P, type AreaTrade } from '../lib/paths'
import { crumbsNode, faqNode, serviceNode } from '../lib/schema'
import { useLive } from '../lib/site-context'

type Place = { slug: string; name: string; city: string }
const district = (slug: string): Place | null => {
  const d = WARSAW?.districts.find((x) => x.slug === slug)
  return d ? { slug: d.slug, name: d.name, city: 'warszawa' } : null
}
const suburb = (slug: string): Place | null => {
  const c = SUBURBS.find((x) => x.slug === slug)
  return c ? { slug: c.slug, name: c.name, city: c.slug } : null
}
const place = (slug: string) => district(slug) ?? suburb(slug)

const INTRO_TRADE: Record<AreaTrade, (loc: string) => string> = {
  elektryk: (loc) => `Elektryk Maksikon przyjeżdża ${loc} do awarii i drobnych montaży: brak prądu, wybijające bezpieczniki, gniazdka, lampy, podłączenie płyty, wymiana tablicy z bezpiecznikami.`,
  hydraulik: (loc) => `Hydraulik Maksikon przyjeżdża ${loc} do przecieków, zatkanych odpływów, cieknących baterii i spłuczek, a także podłącza pralki i zmywarki.`,
  'zlota-raczka': (loc) => `Złota rączka Maksikon przyjeżdża ${loc} do drobnych prac: wieszania półek, karniszy i telewizorów, regulacji drzwi, wymiany zamków i składania mebli.`,
}

export default function AreaPage({ trade, slug }: { trade: AreaTrade; slug: string }) {
  const t = useT()
  const live = useLive()
  const p = place(slug)!
  const isWarsaw = p.city === 'warszawa'
  const a = areaInfo(slug, p.name)
  const w = tradeWord[trade]
  const path = areaPath(trade, p)
  const h1 = `${w.nom} ${a.loc}`
  const fee = money(live.travel_fee ?? 50, 'pl')
  const lc = landingContent('pl')[trade]
  const crumbs = [
    { name: t.landing.crumbsHome, path: P.home.pl },
    { name: `${w.nom} Warszawa`, path: LP[trade].pl },
    ...(isWarsaw ? [] : [{ name: t.area.suburbs, path: P.areas.pl }]),
    { name: p.name, path },
  ]
  const jobs = areaJobs(trade, a)
  const faq = areaFaq(trade, p.name, a, isWarsaw, fee)
  const cats = catsOf(trade).slice(0, 3)
  const near = a.near.map(place).filter((x): x is Place => !!x)
  const others = AREA_TRADES.filter((x) => x !== trade)
  const where = isWarsaw ? `${p.name}, Warszawa` : p.name
  const metaTitle = `${w.nom} ${p.name}${isWarsaw ? ' (Warszawa)' : ''} — z dojazdem, cennik | Maksikon`
  const metaDesc = `${w.nom} ${a.loc}: ${jobs.slice(0, 3).map((j) => j.t.toLowerCase()).join(', ')}. ${isWarsaw ? `Dojazd ${fee} wliczony w wycenę.` : 'Dojeżdżamy z Warszawy.'} Opisz problem i zobacz cenę od razu.`
  const Ico = TRADE_ICON[trade]
  return (
    <>
      <Seo
        title={metaTitle}
        description={metaDesc}
        path={path}
        image={trade}
        jsonld={[
          ...serviceNode({ url: `${SITE_URL}${path}`, name: h1, serviceType: lc.serviceType, trade, description: metaDesc, cats, l: 'pl', area: where }),
          faqNode(faq),
          crumbsNode(crumbs),
        ]}
      />
      <Hero
        title={h1}
        lead={`${INTRO_TRADE[trade](a.to)} Opisz problem — od razu pokażemy orientacyjną cenę${isWarsaw ? ' z dojazdem' : ''}.`}
        photo={lc.photo}
        photoAlt={lc.photoAlt}
        chips={lc.chips}
        crumbs={<Crumbs items={crumbs} />}
        formTitle={t.landing.formTitle}
        points={[isWarsaw ? `Dojazd ${a.to} — ${fee}` : `Dojazd ${a.to}`, 'Cena orientacyjna od razu', 'Status zgłoszenia online']}
      />

      <section className="section section--tight">
        <div className="wrap intro">
          <div className="intro__text prose">
            <h2 className="h3"><IPin size={20} /> {p.name}</h2>
            <p>{a.intro}</p>
            <p>
              {isWarsaw
                ? `Do klientów ${a.loc} dojeżdżamy na co dzień. Dojazd na terenie Warszawy kosztuje ${fee} i jest już wliczony w szacunkową cenę z formularza.`
                : `${p.name} jest w naszym obszarze dojazdu. Koszt dojazdu spoza Warszawy potwierdzimy przez telefon, zanim fachowiec wyjedzie.`}
            </p>
          </div>
        </div>
      </section>

      <Jobs jobs={jobs} title={`Typowe zlecenia ${a.loc}`} />

      <section className="section section--paper2" aria-labelledby="ap-prices">
        <div className="wrap">
          <SectionHead id="ap-prices" title={`${w.nom} — przykładowe ceny`} lead={t.services.lead} action={<Link className="more" to={P.prices.pl}>{t.landing.allPrices} <IArrow size={18} /></Link>} />
          <div className="plist plist--cols">
            {cats.map((c) => (
              <PriceTable key={c.slug} cat={c} headingLevel="h3" link={<Link className="more" to={catPath('pl', c.slug)}>{t.prices.seeCategory} <IArrow size={16} /></Link>} />
            ))}
          </div>
        </div>
      </section>

      <HowItWorks />
      <Faq items={faq} title={`${w.nom} ${a.loc} — pytania`} />

      <section className="section section--paper2" aria-labelledby="ap-near">
        <div className="wrap area">
          {near.length > 0 && (
            <div>
              <h2 className="h3" id="ap-near">{w.nom} w pobliżu</h2>
              <ul className="achips">
                {near.map((n) => (
                  <li key={n.slug}><Link className="achip" to={areaPath(trade, n)}>{n.name}</Link></li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="h3">{t.landing.otherTrades} {a.loc}</h2>
            <ul className="tradelinks">
              {others.map((o) => {
                const OI = TRADE_ICON[o]
                return (
                  <li key={o}>
                    <Link to={areaPath(o, p)} className="tradelink">
                      <span className="tradelink__ico"><OI size={22} /></span>
                      <span className="tradelink__txt"><b>{tradeWord[o].nom} {a.loc}</b><span>{t.tradeShort[o]}</span></span>
                      <IArrow size={20} />
                    </Link>
                  </li>
                )
              })}
              <li>
                <Link to={LP[trade].pl} className="tradelink">
                  <span className="tradelink__ico"><Ico size={22} /></span>
                  <span className="tradelink__txt"><b>{w.nom} — cała Warszawa</b><span>{t.tradeShort[trade]}</span></span>
                  <IArrow size={20} />
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
