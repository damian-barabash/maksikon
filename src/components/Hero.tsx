import type { ReactNode } from 'react'
import { useT } from '../i18n'
import EstimateForm from './EstimateForm'
import { ICheck, IPin } from './icons'
import { Photo } from './ui'

/** Hero = the form. Mobile: headline → form → points/photo. Desktop: text + photo | sticky form card. */
export default function Hero({ title, lead, photo = 'hero-lampa', photoAlt, chips, crumbs, formTitle, points }: {
  title: string
  lead: ReactNode
  photo?: string
  photoAlt?: string
  chips?: string[]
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
          <p className="hero__label">{t.labelLine}</p>
          <h1 className="h1">{title}</h1>
          <p className="hero__lead">{lead}</p>
        </div>
        <div className="hero__form">
          <div className="card card--form">
            <EstimateForm chips={chips} title={formTitle} />
          </div>
        </div>
        <div className="hero__aside">
          <ul className="hero__points">
            {(points ?? t.hero.points).map((p) => (
              <li key={p}><span className="hero__tick"><ICheck size={16} /></span>{p}</li>
            ))}
          </ul>
          <figure className="hero__photo">
            <Photo name={photo} alt={photoAlt ?? t.hero.photoAlt} sizes="(min-width: 1100px) 46vw, (min-width: 720px) 90vw, 92vw" priority />
            <figcaption className="hero__tag"><IPin size={16} /> {t.hero.photoTag}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
