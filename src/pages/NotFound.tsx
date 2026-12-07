import Seo from '../components/Seo'
import { useReport } from '../components/Layout'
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
        <p className="nf__code" aria-hidden="true">404</p>
        <h1 className="h1">{t.notFound.title}</h1>
        <p className="lead">{t.notFound.text}</p>
        <div className="nf__btns">
          <BtnLink to={P.home[t.code]} variant="dark" iconEnd>{t.notFound.home}</BtnLink>
          <Btn variant="light" onClick={() => report()}>{t.nav.report}</Btn>
        </div>
      </div>
    </section>
  )
}
