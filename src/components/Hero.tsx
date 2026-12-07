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
      <div className="wrap hero__grid">
        <div className="hero__text">
          {crumbs}
          <h1 className="h1">{title}</h1>
          <p className="hero__lead">{lead}</p>
        </div>
        <div className="hero__form">
          <div className="card card--form">
            <EstimateForm title={formTitle} />
          </div>
        </div>
        <div className="hero__aside">
          <ul className="facts">
            {(points ?? t.hero.points).map((p) => <li key={p}>{p}</li>)}
          </ul>
          <figure className="hero__photo">
            <Photo name={photo} alt={photoAlt ?? t.hero.photoAlt} sizes="(min-width: 1100px) 56vw, (min-width: 720px) 90vw, 92vw" priority />
            <figcaption className="hero__tag">{t.hero.photoTag}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
