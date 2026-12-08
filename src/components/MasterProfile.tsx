import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import mastersBuild from '../data/masters.json'
import { useT } from '../i18n'
import { jobPhotoUrl, rpc } from '../lib/api'
import { fmtDate } from '../lib/format'
import { Flag } from './Flags'
import { IBack, ICamera, IChevron, IClose, IStar, IUser } from './icons'
import { Sheet, tap, tween } from './ui'

// ───────────────────────── data ─────────────────────────
export type MasterJob = { at: string | null; trade: string | null; title: string | null; services: string[]; district: string | null; photos: string[]; rating: number | null; comment: string | null }
export type PublicMaster = {
  id: string
  name: string
  avatar: string | null
  title: Record<string, string> | string | null
  bio: Record<string, string> | string | null
  trades: string[]
  qualifications: string[]
  experience_years: number | null
  languages: string[]
  rating_avg: number | null
  rating_count: number
  jobs_done: number
  reviews: { rating: number; comment: string; author: string | null; at: string }[]
  jobs?: MasterJob[]
}
export const l10n = (v: Record<string, string> | string | null | undefined, l: string) => (!v ? '' : typeof v === 'string' ? v : v[l] || v.pl || '')

// one request per page view, shared by the masters section and the order page
let pending: Promise<PublicMaster[]> | null = null
const load = () => {
  if (import.meta.env.DEV && new URLSearchParams(location.search).get('mock') === 'masters') {
    return import('../dev/mock-masters').then((m) => m.MOCK_MASTERS)
  }
  pending ??= rpc<PublicMaster[]>('public_masters').then((d) => (Array.isArray(d) ? d : [])).catch(() => { pending = null; return mastersBuild as PublicMaster[] })
  return pending
}
export const loadMasters = load
/** Published, verified masters: build-time copy first, then the live list. Never ships mock data. */
export function useMasters() {
  const [list, setList] = useState<PublicMaster[]>(mastersBuild as PublicMaster[])
  useEffect(() => {
    let on = true
    load().then((d) => on && setList(d))
    return () => { on = false }
  }, [])
  return list
}

export const ratingText = (r: number, code: string) => r.toFixed(1).replace('.', code === 'en' ? '.' : ',')

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="stars__s">
          <IStar size={size} filled={false} />
          <span className="stars__fill" style={{ width: `${Math.max(0, Math.min(1, value - i + 1)) * 100}%` }}><IStar size={size} /></span>
        </span>
      ))}
    </span>
  )
}

// ───────────────────────── photo with a graceful fallback ─────────────────────────
export function JobPhoto({ path, alt, className = '', sizes }: { path: string; alt: string; className?: string; sizes?: string }) {
  const t = useT()
  const [state, setState] = useState<'load' | 'ok' | 'err'>('load')
  if (state === 'err')
    return (
      <span className={`jphoto jphoto--err ${className}`} role="img" aria-label={t.masters.noPhoto}>
        <ICamera size={26} />
      </span>
    )
  return (
    <span className={`jphoto ${state === 'ok' ? 'is-ok' : ''} ${className}`}>
      <img src={jobPhotoUrl(path)} alt={alt} loading="lazy" decoding="async" sizes={sizes} onLoad={() => setState('ok')} onError={() => setState('err')} />
    </span>
  )
}

// ───────────────────────── lightbox ─────────────────────────
export function Lightbox({ photos, index, onClose, onIndex }: { photos: string[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const t = useT()
  const s = t.status
  const [dir, setDir] = useState(0)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const open = index != null
  const go = useCallback((d: number) => {
    if (index == null || photos.length < 2) return
    setDir(d)
    onIndex((index + d + photos.length) % photos.length)
  }, [index, photos.length, onIndex])
  useEffect(() => {
    if (!open) return
    // capture phase: Escape closes only the lightbox, not a sheet underneath
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopImmediatePropagation(); onClose() }
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    const html = document.documentElement
    const wasLocked = html.classList.contains('is-locked')
    html.classList.add('is-locked')
    window.addEventListener('keydown', onKey, true)
    return () => {
      if (!wasLocked) html.classList.remove('is-locked')
      window.removeEventListener('keydown', onKey, true)
    }
  }, [open, go, onClose])
  if (!mounted) return null
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="lb" role="dialog" aria-modal="true" aria-label={s.photos} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose}>
          <div className="lb__stage" onClick={(e) => e.stopPropagation()}>
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div
                key={index}
                className="lb__img"
                custom={dir}
                initial={{ opacity: 0, x: dir * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -60 }}
                transition={tween}
                drag={photos.length > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                onDragEnd={(_, i) => { if (i.offset.x < -70) go(1); else if (i.offset.x > 70) go(-1) }}
              >
                <JobPhoto path={photos[index!]} alt={s.photoAlt(index! + 1)} />
              </motion.div>
            </AnimatePresence>
          </div>
          <motion.button type="button" whileTap={tap} className="lb__btn lb__close" onClick={onClose} aria-label={s.close}><IClose size={22} /></motion.button>
          {photos.length > 1 && (
            <>
              <motion.button type="button" whileTap={tap} className="lb__btn lb__prev" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label={s.prev}><IBack size={22} /></motion.button>
              <motion.button type="button" whileTap={tap} className="lb__btn lb__next" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label={s.next}><IChevron size={22} /></motion.button>
              <p className="lb__count" aria-live="polite">{index! + 1} / {photos.length}</p>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

// ───────────────────────── master profile (sheet on mobile, dialog on desktop) ─────────────────────────
export function MasterSheet({ m, onClose }: { m: PublicMaster | null; onClose: () => void }) {
  const [keep, setKeep] = useState<PublicMaster | null>(m)
  useEffect(() => { if (m) setKeep(m) }, [m])
  const cur = m ?? keep
  return (
    <Sheet open={!!m} onClose={onClose} title={cur?.name ?? ''} className="sheet--wide">
      {cur && <MasterBody m={cur} />}
    </Sheet>
  )
}

function MasterBody({ m }: { m: PublicMaster }) {
  const t = useT()
  const l = t.code
  const [lb, setLb] = useState<{ photos: string[]; i: number } | null>(null)
  const title = l10n(m.title, l)
  const bio = l10n(m.bio, l)
  const r = m.rating_avg != null && m.rating_count > 0 ? ratingText(m.rating_avg, l) : null
  const jobs = (m.jobs ?? []).slice(0, 10)
  return (
    <div className="mprof">
      <div className="mprof__head">
        <span className="mprof__img">
          {m.avatar ? <img src={m.avatar} alt="" width={80} height={80} /> : <IUser size={34} />}
        </span>
        <div className="mprof__who">
          {title && <p className="mprof__title">{title}</p>}
          {m.languages.length > 0 && (
            <span className="flags" aria-label={t.masters.langs}>{m.languages.map((x) => <Flag key={x} lang={x} ui={l} />)}</span>
          )}
        </div>
      </div>

      <dl className="mprof__stats">
        <div>
          <dt>{t.masters.ratingK}</dt>
          <dd>{r ? <><IStar size={16} /> {r}</> : <span className="badge">{t.masters.newbie}</span>}</dd>
        </div>
        <div>
          <dt>{t.masters.jobsDone}</dt>
          <dd>{m.jobs_done}</dd>
        </div>
        {m.experience_years != null && m.experience_years > 0 && (
          <div>
            <dt>{t.masters.yearsK}</dt>
            <dd>{m.experience_years}</dd>
          </div>
        )}
      </dl>

      {m.trades.length > 0 && <p className="mprof__trades">{m.trades.map((x) => t.trades[x] ?? x).join(' · ')}</p>}
      {m.qualifications.length > 0 && <ul className="tags">{m.qualifications.map((q) => <li key={q} className="tag">{q}</li>)}</ul>}
      {bio && <p className="mprof__bio">{bio}</p>}

      <h3 className="mprof__h">{t.masters.lastJobs}</h3>
      {jobs.length ? (
        <ul className="mjobs">
          {jobs.map((j, i) => {
            const name = j.title || j.services.join(', ')
            return (
              <motion.li key={`${j.at}-${i}`} className="mjob" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...tween, delay: Math.min(i, 6) * 0.04 }}>
                {j.photos.length > 0 && (
                  <motion.button type="button" whileTap={tap} className="mjob__photo" onClick={() => setLb({ photos: j.photos, i: 0 })} aria-label={`${t.masters.photo}: ${name}`}>
                    <JobPhoto path={j.photos[0]} alt="" />
                    {j.photos.length > 1 && <span className="mjob__more">+{j.photos.length - 1}</span>}
                  </motion.button>
                )}
                <div className="mjob__body">
                  {name && <p className="mjob__t">{name}</p>}
                  {j.title && j.services.length > 0 && <p className="mjob__s">{j.services.join(' · ')}</p>}
                  <p className="mjob__meta">{[j.district, j.at ? fmtDate(j.at, l, { day: 'numeric', month: 'long', year: 'numeric' }) : null].filter(Boolean).join(' · ')}</p>
                  {j.rating != null && (
                    <p className="mjob__r"><Stars value={j.rating} size={14} />{j.comment && <span>„{j.comment}”</span>}</p>
                  )}
                </div>
              </motion.li>
            )
          })}
        </ul>
      ) : (
        <p className="muted">{t.masters.noJobs}</p>
      )}

      {m.reviews.length > 0 && (
        <>
          <h3 className="mprof__h">{t.masters.showReviews}</h3>
          <ul className="reviews">
            {m.reviews.map((rv, i) => (
              <li key={i} className="review">
                <Stars value={rv.rating} size={14} />
                <p>„{rv.comment}”</p>
                {rv.author && <span>— {rv.author}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
      <Lightbox photos={lb?.photos ?? []} index={lb ? lb.i : null} onClose={() => setLb(null)} onIndex={(i) => setLb((x) => (x ? { ...x, i } : x))} />
    </div>
  )
}
