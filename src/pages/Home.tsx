import Hero from '../components/Hero'
import Seo from '../components/Seo'
import { AreaServed, Faq, HowItWorks, Masters, Services, WhyUs } from '../components/sections'
import { homeFaq } from '../content/faq'
import { useT } from '../i18n'
import { faqNode, offerCatalog } from '../lib/schema'
import { P } from '../lib/paths'
import { useLive } from '../lib/site-context'
import { CATEGORIES } from '../data/site'
import { SITE_URL } from '../config'

export default function Home() {
  const t = useT()
  const live = useLive()
  const faq = homeFaq(t, live)
  return (
    <>
      <Seo
        home
        title={t.seo.homeTitle}
        description={t.seo.homeDesc}
        path={P.home[t.code]}
        jsonld={[
          faqNode(faq),
          { '@type': 'Service', '@id': `${SITE_URL}${P.home[t.code]}#services`, name: t.services.title, provider: { '@id': `${SITE_URL}/#business` }, hasOfferCatalog: offerCatalog(t.services.title, CATEGORIES, t.code, 30) },
        ]}
      />
      <Hero title={t.hero.title} lead={t.hero.lead} />
      <HowItWorks />
      <Services />
      <WhyUs />
      <Masters />
      <Faq items={faq} />
      <AreaServed />
    </>
  )
}
