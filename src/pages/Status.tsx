import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Flag } from '../components/Flags'
import { JobPhoto, l10n, Lightbox, loadMasters, MasterSheet, ratingText, Stars, type PublicMaster } from '../components/MasterProfile'
import { Crumbs } from '../components/page-bits'
import PriceTerms from '../components/PriceTerms'
import Seo from '../components/Seo'
import { IAlert, ICalendar, ICheck, IClock, IClose, IMail, IPhone, IPin, IStar, IUser } from '../components/icons'
import { Btn, BtnA, BtnLink, Field, LineLoader, Sheet, tap, tween, useToast } from '../components/ui'
import { useT } from '../i18n'
import { api, ApiError, rpc, type Breakdown, type TicketView } from '../lib/api'
import { fmtDate, money } from '../lib/format'
import { P } from '../lib/paths'
import { telHref } from '../lib/site-context'
import { lastNumber, lastView } from '../lib/storage'

const FLOW = ['new', 'contacted', 'scheduled', 'en_route', 'in_progress', 'done'] as const
const NUM_RE = /^MK-\d{4}-\d{4,}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const POLL_MS = 20_000
const useIsoLayout = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type Load = { s: 'idle' } | { s: 'loading' } | { s: 'ok'; d: TicketView } | { s: 'not_found' } | { s: 'error' }

export default function Status() {
  const t = useT()
  const s = t.status
  const l = t.code
  const [params] = useSearchParams()
  // read the private link only on the client (SSG HTML = the "resend link" form, indexable)
  const [link, setLink] = useState<{ n: string; t: string } | null>(null)
  const [ready, setReady] = useState(false)
  useIsoLayout(() => {
    const n = (params.get('n') || '').trim().toUpperCase()
    const tok = (params.get('t') || '').trim()
    setLink(n && tok ? { n, t: tok } : null)
    setReady(true)
  }, [params])

  const crumbs = [{ name: t.landing.crumbsHome, path: P.home[l] }, { name: s.title, path: P.status[l] }]
  return (
    <>
      <Seo title={`${s.metaTitle} | Maksikon`} description={s.metaDesc} path={P.status[l]} />
      <section className="section section--first ord-page">
        <div className="wrap wrap--narrow">
          <Crumbs items={crumbs} />
          {ready && link ? <Order key={`${link.n}|${link.t}`} n={link.n} tok={link.t} /> : <NoLink />}
        </div>
      </section>
    </>
  )
}

// ───────────────────────── no link: resend form ─────────────────────────
function NoLink() {
  const t = useT()
  const s = t.status
  const l = t.code
  const [last, setLast] = useState<{ n: string; t: string } | null>(null)
  useEffect(() => setLast(lastView()), [])
  return (
    <>
      <h1 className="h1">{s.title}</h1>
      <p className="lead ord-lead">{s.lead}</p>
      <AnimatePresence>
        {last && (
          <motion.div className="ord-last" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={tween}>
            <BtnLink to={`${P.status[l]}?n=${encodeURIComponent(last.n)}&t=${encodeURIComponent(last.t)}`} variant="primary" size="lg" block iconEnd>
              {s.openLast(last.n)}
            </BtnLink>
          </motion.div>
        )}
      </AnimatePresence>
      <LinkForm />
    </>
  )
}

function LinkForm({ number = '' }: { number?: string }) {
  const t = useT()
  const s = t.status
  const [num, setNum] = useState(number)
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  useEffect(() => {
    if (!number) setNum((v) => v || lastNumber() || '')
  }, [number])
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const n = num.trim().toUpperCase()
    const m = email.trim()
    if (!NUM_RE.test(n) || !EMAIL_RE.test(m)) { setErr('validation'); return }
    setBusy(true)
    setErr(null)
    try {
      await api('link', { number: n, email: m })
      setSent(true)
    } catch (ex) {
      setErr(ex instanceof ApiError ? ex.code : 'network')
    } finally {
      setBusy(false)
    }
  }
  return (
    <motion.form className="card ord-form" onSubmit={submit} noValidate layout="size" transition={{ layout: tween }}>
      <div className="ord-form__row">
        <Field label={s.number} value={num} onChange={(e) => { setNum(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '')); setSent(false) }} placeholder={s.numberPh} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
        <Field label={s.email} type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setSent(false) }} placeholder="jan@example.com" />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {err ? (
          <motion.p key="err" className="formerr" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <IAlert size={18} /> {s.errors[err] ?? s.errors.server}
          </motion.p>
        ) : sent ? (
          <motion.p key="ok" className="okmsg" role="status" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <IMail size={18} /> {s.sent}
          </motion.p>
        ) : null}
      </AnimatePresence>
      <Btn type="submit" variant="dark" size="lg" block loading={busy} icon={sent ? undefined : <IMail size={20} />}>{busy ? s.sending : sent ? s.again : s.send}</Btn>
    </motion.form>
  )
}

// ───────────────────────── order view ─────────────────────────
function Order({ n, tok }: { n: string; tok: string }) {
  const t = useT()
  const s = t.status
  const toast = useToast()
  const [st, setSt] = useState<Load>({ s: 'loading' })
  const last = useRef('')

  const fetchIt = useCallback(async (quiet = false) => {
    try {
      const r = await rpc<TicketView | { error: string }>('public_ticket_view', { p_number: n, p_token: tok })
      if ('error' in r) {
        setSt({ s: 'not_found' })
        return
      }
      const json = JSON.stringify(r)
      if (json === last.current) return // nothing changed → no re-render, no flicker
      const prev = last.current ? (JSON.parse(last.current) as TicketView) : null
      last.current = json
      setSt({ s: 'ok', d: r })
      if (quiet && prev && prev.status !== r.status) toast(`${s.updated}: ${s.names[r.status]}`, 'info')
    } catch {
      if (!quiet) setSt({ s: 'error' })
    }
  }, [n, tok, s, toast])

  useEffect(() => {
    void fetchIt()
    const id = setInterval(() => { if (document.visibilityState === 'visible') void fetchIt(true) }, POLL_MS)
    const vis = () => { if (document.visibilityState === 'visible') void fetchIt(true) }
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', vis) }
  }, [fetchIt])

  if (st.s === 'loading' || st.s === 'idle')
    return (<><h1 className="h1">{s.title}</h1><LineLoader label={s.loading} className="ord-loading" /></>)
  if (st.s === 'not_found')
    return (
      <>
        <h1 className="h1">{s.title}</h1>
        <motion.div className="ord-bad" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={tween}>
          <span className="ord-bad__ico"><IAlert size={26} /></span>
          <div>
            <h2 className="h3">{s.badLink}</h2>
            <p className="muted">{s.badLinkText}</p>
          </div>
        </motion.div>
        <LinkForm number={NUM_RE.test(n) ? n : ''} />
      </>
    )
  if (st.s === 'error')
    return (
      <>
        <h1 className="h1">{s.title}</h1>
        <p className="formerr ord-neterr"><IAlert size={18} /> {s.errors.network}</p>
        <Btn variant="dark" onClick={() => { setSt({ s: 'loading' }); void fetchIt() }}>{t.common.retry}</Btn>
      </>
    )
  return <OrderView d={st.d} n={n} tok={tok} refresh={() => fetchIt(true)} />
}

function OrderView({ d, n, tok, refresh }: { d: TicketView; n: string; tok: string; refresh: () => Promise<void> }) {
  const t = useT()
  const s = t.status
  const l = t.code
  const cancelled = d.status === 'cancelled'
  const done = d.status === 'done'
  const working = d.status === 'in_progress' || (!!d.work.started_at && !done && !cancelled)
  const [lb, setLb] = useState<number | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)

  return (
    <div className="ord">
      {/* status head */}
      <motion.header className={`ord-head ${cancelled ? 'is-cancelled' : ''} ${done ? 'is-done' : ''}`} layout="position">
        <div className="ord-head__top">
          <span className="ord-head__num">{d.number}</span>
          {d.urgent && !done && !cancelled && <span className="badge badge--urgent">{s.urgent}</span>}
        </div>
        <h1 className="ord-head__name">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={d.status} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={tween}>
              {s.names[d.status]}
            </motion.span>
          </AnimatePresence>
        </h1>
        <p className="ord-head__desc">{s.desc[d.status]}</p>
        {!cancelled && <Progress status={d.status} />}
      </motion.header>

      <AnimatePresence initial={false}>
        {working && <motion.div key="work" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}><WorkCard d={d} /></motion.div>}
      </AnimatePresence>

      {!done && !cancelled && <VisitCard d={d} />}

      <MasterCard d={d} />

      {done && d.breakdown ? <BillCard b={d.breakdown} total={d.final_price ?? d.breakdown.total} /> : !working && <PriceCard d={d} />}

      {done && d.after_photos.length > 0 && (
        <Box title={s.photos}>
          <ul className="ord-photos">
            {d.after_photos.map((p, i) => (
              <motion.li key={p} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...tween, delay: i * 0.05 }}>
                <motion.button type="button" whileTap={tap} className="ord-photos__btn" onClick={() => setLb(i)} aria-label={s.photoAlt(i + 1)}>
                  <JobPhoto path={p} alt="" />
                </motion.button>
              </motion.li>
            ))}
          </ul>
          <Lightbox photos={d.after_photos} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
        </Box>
      )}

      {done && (d.review || d.can_review) && <ReviewCard d={d} n={n} tok={tok} refresh={refresh} />}

      <Box title={s.timeline}>
        <Timeline d={d} />
      </Box>

      <Box title={s.description}>
        <p className="ord-text">{d.description}</p>
        <p className="muted ord-created">{s.created}: {fmtDate(d.created_at, l)}</p>
      </Box>

      <div className="ord-btns">
        {d.can_cancel && (
          <Btn variant="ghost" className="ord-cancel" icon={<IClose size={18} />} onClick={() => setCancelOpen(true)}>{s.cancel}</Btn>
        )}
        <BtnLink to={`${P.home[l]}#zgloszenie`} variant="light">{s.newReq}</BtnLink>
      </div>

      <CancelSheet open={cancelOpen} onClose={() => setCancelOpen(false)} n={n} tok={tok} refresh={refresh} />
    </div>
  )
}

function Box({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <motion.section className={`card ord-box ${className}`} layout="position" transition={tween}>
      {title && <h2 className="h3 ord-box__h">{title}</h2>}
      {children}
    </motion.section>
  )
}

/** six segments that fill up to the current status */
function Progress({ status }: { status: string }) {
  const idx = FLOW.indexOf(status as (typeof FLOW)[number])
  return (
    <div className="ord-prog" aria-hidden="true">
      {FLOW.map((k, i) => (
        <span key={k} className="ord-prog__seg">
          <motion.span initial={false} animate={{ scaleX: i <= idx ? 1 : 0 }} transition={{ duration: 0.45, delay: i <= idx ? i * 0.06 : 0, ease: [0.22, 1, 0.36, 1] }} />
        </span>
      ))}
    </div>
  )
}

function Timeline({ d }: { d: TicketView }) {
  const t = useT()
  const s = t.status
  const l = t.code
  const cancelled = d.status === 'cancelled'
  const when = (st: string) => d.history.filter((h) => h.to === st).at(-1)?.at ?? (st === 'new' ? d.created_at : undefined)
  const reached = new Set(['new', ...d.history.map((h) => h.to)])
  const idx = FLOW.indexOf(d.status as (typeof FLOW)[number])
  const steps: string[] = cancelled ? [...FLOW.filter((k) => reached.has(k)), 'cancelled'] : [...FLOW]
  return (
    <ol className="tl">
      {steps.map((st, i) => {
        const isDone = cancelled ? true : i <= idx
        const cur = cancelled ? st === 'cancelled' : i === idx
        const at = isDone ? when(st) : undefined
        return (
          <motion.li key={st} className={`tl__item ${isDone ? 'is-done' : ''} ${cur ? 'is-cur' : ''} ${st === 'cancelled' ? 'is-cancel' : ''}`} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ ...tween, delay: i * 0.04 }}>
            <span className="tl__dot">{isDone && (st === 'cancelled' ? <IClose size={14} /> : <ICheck size={14} />)}</span>
            <span className="tl__txt">
              <b>{s.names[st]}</b>
              {at && <small>{fmtDate(at, l)}</small>}
            </span>
          </motion.li>
        )
      })}
    </ol>
  )
}

function VisitCard({ d }: { d: TicketView }) {
  const t = useT()
  const s = t.status
  const l = t.code
  const full: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }
  return (
    <Box className="ord-facts">
      <p><ICalendar size={20} /> <span><b>{s.visit}</b>{d.scheduled_at ? fmtDate(d.scheduled_at, l, full) : s.notScheduled}</span></p>
      {!d.scheduled_at && d.requested_at && <p><IClock size={20} /> <span><b>{s.requested}</b>{fmtDate(d.requested_at, l, full)}</span></p>}
      {(d.address || d.district) && <p><IPin size={20} /> <span><b>{s.address}</b>{[d.address, d.district].filter(Boolean).join(', ')}</span></p>}
    </Box>
  )
}

function MasterCard({ d }: { d: TicketView }) {
  const t = useT()
  const s = t.status
  const l = t.code
  const m = d.master
  const [profile, setProfile] = useState<PublicMaster | null>(null)
  const [busy, setBusy] = useState(false)
  const open = async () => {
    if (!m) return
    setBusy(true)
    const list = await loadMasters()
    setBusy(false)
    const found = list.find((x) => x.id === m.id)
    setProfile(found ?? { id: m.id, name: m.name, avatar: m.avatar, title: m.title, bio: null, trades: [], qualifications: [], experience_years: null, languages: m.languages ?? [], rating_avg: m.rating_avg, rating_count: m.rating_count, jobs_done: m.jobs_done, reviews: [], jobs: [] })
  }
  const r = m?.rating_avg != null && m.rating_count > 0 ? ratingText(m.rating_avg, l) : null
  const title = l10n(m?.title, l)
  return (
    <Box title={s.master}>
      {m ? (
        <>
          <motion.div className="ord-m" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={tween}>
            <span className="ord-m__img">{m.avatar ? <img src={m.avatar} alt="" width={72} height={72} /> : <IUser size={30} />}</span>
            <div className="ord-m__body">
              <p className="ord-m__name">{m.name}</p>
              {title && <p className="ord-m__title">{title}</p>}
              <p className="ord-m__meta">
                {r ? <><Stars value={m.rating_avg!} size={15} /> <span>{r}</span> <span className="muted">· {t.masters.reviews(m.rating_count)}</span></> : <span className="badge">{t.masters.newbie}</span>}
              </p>
              {m.languages && m.languages.length > 0 && <span className="flags" aria-label={t.masters.langs}>{m.languages.map((x) => <Flag key={x} lang={x} ui={l} />)}</span>}
            </div>
          </motion.div>
          <div className="ord-m__btns">
            {m.phone && <BtnA href={telHref(m.phone)} variant="primary" size="lg" icon={<IPhone size={20} />}>{s.call}</BtnA>}
            {m.public && <Btn variant="light" onClick={open} loading={busy} iconEnd>{s.seeProfile}</Btn>}
          </div>
          <MasterSheet m={profile} onClose={() => setProfile(null)} />
        </>
      ) : (
        <p className="muted">{s.noMaster}</p>
      )}
    </Box>
  )
}

function PriceCard({ d }: { d: TicketView }) {
  const t = useT()
  const s = t.status
  const l = t.code
  const terms = { included_min: d.terms.included_min, hourly_rate: d.terms.hourly_rate, step_min: d.terms.step_min, travel_max: d.terms.travel_max, trip_fee: d.terms.trip_fee, trip_min: d.terms.trip_min }
  return (
    <Box title={d.price_source === 'agreed' ? s.priceAgreed : s.price}>
      {d.price != null ? <p className="ord-price">{money(d.price, l)}</p> : <p className="muted">{s.priceTbd}</p>}
      {d.summary && <p className="ord-sum">{d.summary}</p>}
      {d.items.length > 0 && (
        <ul className="ord-items">
          {d.items.map((i) => (
            <li key={i.code}>
              <span>{i.name}{i.qty > 1 || (i.unit !== 'usluga' && i.unit !== 'szt') ? ` × ${String(i.qty).replace('.', l === 'en' ? '.' : ',')}` : ''}</span>
              {i.unit_price != null && <span className="ord-items__p">{money(Math.round(i.unit_price * i.qty), l)}</span>}
            </li>
          ))}
        </ul>
      )}
      <PriceTerms terms={terms} className="ord-terms" />
    </Box>
  )
}

// ── live work: timer + included time + price so far ──
const clock = (sec: number) => {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), x = Math.floor(sec % 60)
  return `${h ? `${h}:` : ''}${String(m).padStart(h ? 2 : 1, '0')}:${String(x).padStart(2, '0')}`
}
function useNow(on: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [on])
  return now
}
function WorkCard({ d }: { d: TicketView }) {
  const t = useT()
  const s = t.status
  const l = t.code
  const started = d.work.started_at ? new Date(d.work.started_at).getTime() : null
  const finished = d.work.finished_at ? new Date(d.work.finished_at).getTime() : null
  const now = useNow(!!started && !finished)
  const sec = started ? Math.max(0, ((finished ?? now) - started) / 1000) : 0
  const lp = d.live_price
  const allowed = lp?.allowed_min ?? d.terms.included_min + (d.work.materials_trip ? d.terms.trip_min : 0)
  const workedMin = Math.ceil(sec / 60)
  const pct = Math.min(1, sec / 60 / Math.max(1, allowed))
  const over = workedMin > allowed
  // same formula as the server (ticket_price): overtime per started step
  const live = useMemo(() => {
    if (!lp) return null
    const step = lp.overtime_step_min || d.terms.step_min
    const units = Math.ceil(Math.max(0, workedMin - lp.allowed_min) / step)
    return lp.base + lp.travel + lp.trip + Math.round(units * lp.hourly_rate * step / 60 * 100) / 100
  }, [lp, workedMin, d.terms.step_min])
  return (
    <Box className="ord-work" title={s.working}>
      {started ? (
        <>
          <p className="ord-work__clock" aria-live="off">{clock(sec)}</p>
          <p className="muted ord-work__since">{finished ? s.workFinished : s.workingSince(fmtDate(d.work.started_at!, l, { hour: '2-digit', minute: '2-digit' }))}</p>
          <div className={`ord-meter ${over ? 'is-over' : ''}`} role="img" aria-label={`${workedMin} / ${allowed} min`}>
            <motion.span initial={false} animate={{ width: `${pct * 100}%` }} transition={{ duration: 0.6 }} />
          </div>
          <p className="ord-meter__txt">
            <span>{s.min(workedMin)}</span>
            <span className={over ? 'is-over' : 'muted'}>{over ? `+${s.min(workedMin - allowed)} ${s.overIncluded}` : s.included(allowed)}</span>
          </p>
        </>
      ) : (
        <LineLoader />
      )}
      <AnimatePresence initial={false}>
        {d.work.materials_trip && (
          <motion.p key="trip" className="ord-trip" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={tween}>
            {s.trip(money(d.terms.trip_fee, l), d.terms.trip_min)}
          </motion.p>
        )}
      </AnimatePresence>
      {live != null && (
        <div className="ord-live">
          <span>{s.livePrice}</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.b key={live} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={tween}>{money(live, l)}</motion.b>
          </AnimatePresence>
          <small className="muted">{s.livePriceNote}</small>
        </div>
      )}
    </Box>
  )
}

function BillCard({ b, total }: { b: Breakdown; total: number }) {
  const t = useT()
  const s = t.status
  const l = t.code
  const rows: [string, string, number | null][] = [
    [s.rows.base, money(b.base, l), b.base],
    [s.rows.travel, money(b.travel, l), b.travel],
    ...(b.materials_trip ? [[s.rows.trip, money(b.trip, l), b.trip] as [string, string, number]] : []),
    [s.rows.worked, `${s.min(b.worked_min)} · ${s.included(b.allowed_min)}`, null],
    ...(b.overtime > 0 ? [[s.rows.extra(b.overtime_units, b.overtime_step_min), money(b.overtime, l), b.overtime] as [string, string, number]] : []),
  ]
  return (
    <Box title={s.final} className="ord-bill">
      <dl className="bill">
        {rows.map(([k, v], i) => (
          <motion.div key={k} className="bill__row" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ ...tween, delay: i * 0.05 }}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </motion.div>
        ))}
        <motion.div className="bill__row bill__total" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...tween, delay: rows.length * 0.05 }}>
          <dt>{s.total}</dt>
          <dd>{money(total, l)}</dd>
        </motion.div>
        {b.materials_client != null && b.materials_client > 0 && (
          <div className="bill__row bill__note">
            <dt>{s.rows.materials}</dt>
            <dd>{money(b.materials_client, l)}</dd>
          </div>
        )}
      </dl>
      {b.method && s.paid[b.method] && <p className="badge badge--ok bill__paid"><ICheck size={14} /> {s.paid[b.method]}</p>}
    </Box>
  )
}

function ReviewCard({ d, n, tok, refresh }: { d: TicketView; n: string; tok: string; refresh: () => Promise<void> }) {
  const t = useT()
  const s = t.status
  const toast = useToast()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  if (d.review)
    return (
      <Box title={s.reviewYours}>
        <p className="ord-rev"><Stars value={d.review.rating} size={22} /> <b>{d.review.rating}/5</b></p>
        {d.review.comment && <p className="ord-rev__c">„{d.review.comment}”</p>}
      </Box>
    )
  const send = async (e: FormEvent) => {
    e.preventDefault()
    if (!rating) { setErr('validation'); return }
    setBusy(true)
    setErr(null)
    try {
      const r = await rpc<{ ok?: boolean; error?: string }>('public_ticket_review', { p_number: n, p_token: tok, p_rating: rating, p_comment: comment.trim() })
      if (r.error) throw new ApiError(r.error)
      toast(s.reviewSent)
      await refresh()
    } catch (ex) {
      setErr(ex instanceof ApiError ? ex.code : 'network')
    } finally {
      setBusy(false)
    }
  }
  const shown = hover || rating
  return (
    <Box title={s.review} className="ord-review">
      <form onSubmit={send} noValidate className="ord-review__f">
        <p className="muted">{s.reviewLead}</p>
        <div className="rstars" role="radiogroup" aria-label={s.review} onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <motion.button
              key={i}
              type="button"
              role="radio"
              aria-checked={rating === i}
              aria-label={s.star(i)}
              className={`rstars__b ${i <= shown ? 'is-on' : ''}`}
              whileTap={{ scale: 0.85 }}
              animate={{ scale: i <= rating ? [1, 1.18, 1] : 1 }}
              transition={{ duration: 0.25, delay: i <= rating ? (i - 1) * 0.03 : 0 }}
              onMouseEnter={() => setHover(i)}
              onClick={() => { setRating(i); setErr(null) }}
            >
              <IStar size={36} filled={i <= shown} />
            </motion.button>
          ))}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="rev-c">{s.reviewComment}</label>
          <div className="ta"><textarea id="rev-c" rows={3} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={s.reviewPh} /></div>
        </div>
        <AnimatePresence>
          {err && (
            <motion.p className="formerr" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <IAlert size={18} /> {s.reviewErr[err] ?? (err === 'network' ? s.errors.network : s.errors.server)}
            </motion.p>
          )}
        </AnimatePresence>
        <Btn type="submit" variant="primary" size="lg" block loading={busy}>{s.reviewSend}</Btn>
      </form>
    </Box>
  )
}

function CancelSheet({ open, onClose, n, tok, refresh }: { open: boolean; onClose: () => void; n: string; tok: string; refresh: () => Promise<void> }) {
  const t = useT()
  const s = t.status
  const toast = useToast()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const cancel = async () => {
    setBusy(true)
    setErr(null)
    try {
      const r = await rpc<{ ok?: boolean; error?: string }>('public_ticket_cancel', { p_number: n, p_token: tok, p_reason: reason.trim() })
      if (r.error) throw new ApiError(r.error)
      onClose()
      toast(s.cancelled)
      await refresh()
    } catch (e) {
      const c = e instanceof ApiError ? e.code : 'network'
      setErr(c === 'too_late' ? s.too_late : c === 'denied' ? s.denied : s.errors.network)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={s.cancelTitle}
      footer={
        <>
          <Btn variant="dark" block loading={busy} onClick={cancel} className="btn--danger">{s.cancelYes}</Btn>
          <Btn variant="light" block onClick={onClose}>{s.cancelNo}</Btn>
        </>
      }
    >
      <p className="sheet__text">{s.cancelText}</p>
      <div className="field">
        <label className="field__label" htmlFor="creason">{s.cancelReason}</label>
        <div className="ta"><textarea id="creason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={s.cancelReasonPh} maxLength={300} /></div>
      </div>
      <AnimatePresence>
        {err && (
          <motion.p className="formerr" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={tween}>
            <IAlert size={18} /> {err}
          </motion.p>
        )}
      </AnimatePresence>
    </Sheet>
  )
}

