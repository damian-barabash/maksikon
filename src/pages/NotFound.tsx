import { motion } from 'motion/react'
import Seo from '../components/Seo'
import { useReport } from '../components/Layout'
import { IArrow, Stripes } from '../components/icons'
import { Btn, BtnLink } from '../components/ui'
import { useT } from '../i18n'
import { P } from '../lib/paths'

export default function NotFound() {
  const t = useT()
  const report = useReport()
  return (
    <section className="nf">
      <Seo title={`${t.notFound.title} | Maksikon`} description={t.notFound.text} path="/404/" noindex />
      <div className="wrap nf__in">
        <motion.div className="nf__code" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} aria-hidden="true">
          <Stripes n={5} className="nf__stripes" />
          404
        </motion.div>
        <h1 className="h1">{t.notFound.title}</h1>
        <p className="lead">{t.notFound.text}</p>
        <div className="nf__btns">
          <BtnLink to={P.home[t.code]} variant="dark" iconEnd={<IArrow size={20} />}>{t.notFound.home}</BtnLink>
          <Btn variant="light" onClick={() => report()}>{t.nav.report}</Btn>
        </div>
      </div>
    </section>
  )
}
