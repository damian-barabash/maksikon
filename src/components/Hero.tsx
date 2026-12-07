import type { ReactNode } from 'react'
import { useT } from '../i18n'
import EstimateForm from './EstimateForm'
import { Photo } from './ui'

/** Hero = the form. Mobile: headline → form → facts → photo. Desktop: headline, facts, photo | sticky form card. */
export default function Hero({ title, lead, photo = 'hero-lampa', photoAlt, crumbs, formTitle, points }: {
  title: string
  lead: ReactNode
  photo?: string
  photoAlt?: string
  crumbs?: ReactNode
  formTitle?: string
  points?: string[]
}) {
  const t = useT()
  return (
    <section className="hero">
      <div className="hero__panel">
        <div className="hero__bg" aria-hidden="true">
          <Photo name={photo} alt="" sizes="100vw" priority />
        </div>
        <div className="wrap hero__grid">
          <div className="hero__text">
            {crumbs}
            <h1 className="h1">{title}</h1>
          </div>
          {/* mobile: below the form (the form must fit the first screen); desktop: under the headline */}
          <div className="hero__more">
            <p className="hero__lead">{lead}</p>
            <ul className="facts">
              {(points ?? t.hero.points).map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
          <div className="hero__form">
            <div className="card card--form">
              <EstimateForm title={formTitle} />
            </div>
          </div>
        </div>
        <span className="hero__tag">{t.hero.photoTag}</span>
      </div>
      {photoAlt ? <span className="sr-only">{photoAlt}</span> : null}
    </section>
  )
}
