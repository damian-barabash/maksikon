import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Flag } from '../components/Flags'
import { Stars } from '../components/sections'
import Seo from '../components/Seo'
import { IAlert, IBack, ICalendar, ICamera, ICheck, IClock, IClose, IMail, IUser } from '../components/icons'
import { Btn, BtnLink, CheckDraw, Chip, ChipGroup, Field, SheetSelect, tween, LineLoader, Stepper, Check, YesNo } from '../components/ui'
import { SUBURBS, WARSAW } from '../data/site'
import { useT } from '../i18n'
import { api, ApiError, type SlotMaster, type Slots } from '../lib/api'
import { callbackTime } from '../lib/hours'
import { money } from '../lib/format'
import { resizeImage } from '../lib/image'
import { P } from '../lib/paths'
import { useLive } from '../lib/site-context'
import PriceTerms from '../components/PriceTerms'
import { draftKey, loadTicket, patchTicket, rememberEmail, store, type OpenTicket } from '../lib/storage'

// ───────────────────────── local form model (mirrors `update`) ─────────────────────────
type Details = {
  property?: string
  floor?: number
  elevator?: boolean
  parking?: string
  access?: string
  access_note?: string
  who_present?: string
  materials?: string
  age_of_installation?: string
  contact_pref?: string
  best_call_time?: string
  invoice?: boolean
  nip?: string
  source?: string
}
type Form = {
  email: string
  client_name: string
  city: string
  other_city: string
  district: string
  street: string
  postal_code: string
  requested_at: string
  preferred_master_id: string
  time_chips: string[]
  time_other: string
  more: string
  details: Details
}
const EMPTY: Form = { email: '', client_name: '', city: '', other_city: '', district: '', street: '', postal_code: '', requested_at: '', preferred_master_id: '', time_chips: [], time_other: '', more: '', details: {} }
type Meta = { step: number; sentEmail: string; sentMore: string; photos: string[] }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const STEPS = ['email', 'time', 'address', 'access', 'details', 'contact'] as const
const MAX_PHOTOS = 6
type Upload = { id: string; thumb: string; state: 'up' | 'wait' | 'err' }
type Save = 'idle' | 'saving' | 'saved' | 'error'

const warsawTime = (iso: string, l: string) => new Intl.DateTimeFormat(l, { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
const dayDate = (d: string) => new Date(`${d}T12:00:00Z`)
const ymdWarsaw = (date: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)

export default function Request() {
  const t = useT()
  const l = t.code
  const [params] = useSearchParams()
  const [tk, setTk] = useState<OpenTicket | null | undefined>(undefined) // undefined = not read yet (SSR/first paint)

  useEffect(() => {
    setTk(loadTicket(params.get('n')))
  }, [params])

  return (
    <>
      <Seo title={`${t.req.metaTitle} | Maksikon`} description={t.req.lead} path={P.request[l]} noindex />
      <section className="section section--first req">
        <div className="wrap wrap--narrow">
          {tk === undefined ? <LineLoader label={t.common.loading} /> : tk === null ? <Missing /> : <Wizard tk={tk} onTicket={setTk} />}
        </div>
      </section>
    </>
  )
}

function Missing() {
  const t = useT()
  const l = t.code
  return (
    <motion.div className="card req__missing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <span className="req__missingIco"><IAlert size={28} /></span>
      <h1 className="h2">{t.req.missing.title}</h1>
      <p className="muted">{t.req.missing.text}</p>
      <div className="req__btns">
        <BtnLink to={`${P.home[l]}#zgloszenie`} variant="primary">{t.req.missing.newReq}</BtnLink>
        <BtnLink to={P.status[l]} variant="light">{t.req.missing.status}</BtnLink>
      </div>
    </motion.div>
  )
}

// ───────────────────────── wizard ─────────────────────────
function Wizard({ tk, onTicket }: { tk: OpenTicket; onTicket: (t: OpenTicket) => void }) {
  const t = useT()
  const r = t.req
  const l = t.code
  const reduce = useReducedMotion()

  const saved = useMemo(() => store.get<{ form: Form; meta: Meta }>(draftKey(tk)), [tk.number, tk.token]) // eslint-disable-line react-hooks/exhaustive-deps
  // a new order always starts at step 1 with an empty form; only a remembered e-mail is pre-filled (already on the ticket)
  const [form, setForm] = useState<Form>({ ...EMPTY, ...(tk.email ? { email: tk.email } : {}), ...saved?.form, details: { ...saved?.form?.details } })
  const [meta, setMeta] = useState<Meta>(saved?.meta ?? { step: 0, sentEmail: tk.email ?? '', sentMore: '', photos: [] })
  const [dir, setDir] = useState(1)
  const [save, setSave] = useState<Save>('idle')
  const [blocked, setBlocked] = useState<'locked' | 'denied' | null>(null)
  const [emailErr, setEmailErr] = useState(false)
  const [emailBusy, setEmailBusy] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [done, setDone] = useState(!!tk.completed)

  // persist locally — a reload or coming back later continues where the client stopped
  useEffect(() => {
    store.set(draftKey(tk), { form, meta })
  }, [form, meta, tk.number, tk.token]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── autosave: accumulate a patch, send it after ~800 ms of quiet ──
  const patch = useRef<Record<string, unknown>>({})
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inflight = useRef<Promise<unknown> | null>(null)
  const base = useMemo(() => ({ number: tk.number, token: tk.token, lang: l }), [tk.number, tk.token, l])

  const send = useCallback(
    async (body: Record<string, unknown>) => {
      if (blocked) return null
      setSave('saving')
      try {
        const res = await api<{ ok: true; pin_sent: boolean }>('update', { ...base, ...body })
        setSave('saved')
        return res
      } catch (e) {
        const c = e instanceof ApiError ? e.code : 'network'
        if (c === 'locked' || c === 'denied') {
          setBlocked(c)
          setSave('idle')
        } else setSave('error')
        throw e
      }
    },
    [base, blocked],
  )

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    const body = patch.current
    if (!Object.keys(body).length) return inflight.current
    patch.current = {}
    const p = send(body).catch((e) => {
      // keep unsent changes; retry with the next change or in 4 s
      if (!(e instanceof ApiError) || (e.code !== 'locked' && e.code !== 'denied' && e.code !== 'validation')) {
        patch.current = { ...body, ...patch.current, details: { ...(body.details as object), ...(patch.current.details as object) } }
        if (!(patch.current.details && Object.keys(patch.current.details as object).length)) delete patch.current.details
        timer.current = setTimeout(() => void flush(), 4000)
      }
    })
    inflight.current = p
    return p
  }, [send])

  const queue = useCallback(
    (p: Record<string, unknown>, now = false) => {
      const cur = patch.current
      patch.current = { ...cur, ...p, ...(p.details ? { details: { ...(cur.details as object), ...(p.details as object) } } : {}) }
      if (timer.current) clearTimeout(timer.current)
      if (now) void flush()
      else timer.current = setTimeout(() => void flush(), 800)
    },
    [flush],
  )
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  // field setters
  const set = <K extends keyof Form>(k: K, v: Form[K], toServer?: Record<string, unknown>, now = false) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (toServer) queue(toServer, now)
  }
  const setD = <K extends keyof Details>(k: K, v: Details[K]) => {
    setForm((f) => ({ ...f, details: { ...f.details, [k]: v } }))
    queue({ details: { [k]: v ?? null } })
  }

  // ── e-mail: saved only on blur / next / button (never per keystroke — a new address mails a PIN) ──
  const emailJob = useRef<{ e: string; p: Promise<boolean> } | null>(null)
  const saveEmail = useCallback(async (): Promise<boolean> => {
    const e = form.email.trim()
    if (!e || e.toLowerCase() === meta.sentEmail.toLowerCase()) return true
    // blur + "Dalej" fire together → one request per address
    if (emailJob.current?.e === e.toLowerCase()) return emailJob.current.p
    const job = saveEmailNow(e)
    emailJob.current = { e: e.toLowerCase(), p: job }
    const ok = await job
    if (!ok) emailJob.current = null
    return ok
  }, [form.email, meta.sentEmail]) // eslint-disable-line react-hooks/exhaustive-deps
  const saveEmailNow = async (e: string): Promise<boolean> => {
    if (!EMAIL_RE.test(e)) {
      setEmailErr(true)
      return false
    }
    setEmailErr(false)
    setEmailBusy(true)
    try {
      await flush()
      const res = await send({ email: e, ...(form.client_name.trim() ? { client_name: form.client_name.trim() } : {}) })
      setMeta((m) => ({ ...m, sentEmail: e }))
      rememberEmail(tk.phone, e)
      void res
      return true
    } catch (err) {
      if (err instanceof ApiError && err.code === 'validation') setEmailErr(true)
      return err instanceof ApiError && err.code === 'validation' ? false : true
    } finally {
      setEmailBusy(false)
    }
  }

  // ── photos: resized to ≤1600 px JPEG, uploaded one by one (shared by the e-mail and details cards) ──
  const [uploads, setUploads] = useState<Upload[]>([])
  const [photoErr, setPhotoErr] = useState(false)
  const queueRef = useRef<{ id: string; file: File }[]>([])
  const running = useRef(false)
  const [serverCount, setServerCount] = useState<number | null>(null)
  const [batch, setBatch] = useState({ total: 0, done: 0 })
  const pump = useCallback(async () => {
    if (running.current) return
    running.current = true
    try {
      while (queueRef.current.length) {
        const job = queueRef.current[0]
        setUploads((u) => u.map((x) => (x.id === job.id ? { ...x, state: 'up' } : x)))
        try {
          const url = await resizeImage(job.file)
          await flush()
          const res = (await send({ photos: [url] })) as { photos?: number } | null
          if (res && typeof res.photos === 'number') setServerCount(res.photos)
          const thumb = await resizeImage(job.file, 240, 60_000).catch(() => url)
          setMeta((m) => ({ ...m, photos: [...m.photos, thumb].slice(0, MAX_PHOTOS) }))
          setUploads((u) => u.filter((x) => x.id !== job.id))
          setBatch((b) => ({ ...b, done: b.done + 1 }))
        } catch {
          setPhotoErr(true)
          setUploads((u) => u.map((x) => (x.id === job.id ? { ...x, state: 'err' } : x)))
        }
        queueRef.current.shift()
      }
    } finally {
      running.current = false
    }
  }, [flush, send])
  const addPhotos = useCallback(async (files: FileList | null) => {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name))
    if (!list.length) return
    setPhotoErr(false)
    const room = MAX_PHOTOS - meta.photos.length - uploads.filter((u) => u.state !== 'err').length
    const take = list.slice(0, Math.max(0, room))
    const items: Upload[] = []
    for (const file of take) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const thumb = await resizeImage(file, 240, 60_000).catch(() => '')
      items.push({ id, thumb, state: 'wait' })
      queueRef.current.push({ id, file })
    }
    setUploads((u) => [...u, ...items])
    setBatch((b) => (running.current ? { ...b, total: b.total + items.length } : { total: items.length, done: 0 }))
    void pump()
  }, [meta.photos.length, uploads, pump])
  const dropUpload = useCallback((id: string) => {
    // only photos that are not on the server yet can be removed (waiting or failed)
    queueRef.current = queueRef.current.filter((q, i) => i === 0 && running.current ? true : q.id !== id)
    setUploads((u) => {
      const it = u.find((x) => x.id === id)
      if (it?.state === 'wait') setBatch((b) => ({ ...b, total: Math.max(b.done, b.total - 1) }))
      return u.filter((x) => x.id !== id || x.state === 'up')
    })
    if (!queueRef.current.length) setPhotoErr(false)
  }, [])
  const photosProps = { saved: meta.photos, uploads, batch, err: photoErr, full: meta.photos.length >= MAX_PHOTOS || (serverCount ?? 0) >= MAX_PHOTOS, onAdd: addPhotos, onDrop: dropUpload }

  // ── description_more is APPENDED server-side → send only the new part, once, when leaving the card ──
  const saveMore = useCallback(() => {
    const cur = form.more.trim()
    const prev = meta.sentMore
    if (!cur || cur === prev) return
    const add = prev && cur.startsWith(prev) ? cur.slice(prev.length).trim() : cur
    if (!add) return
    setMeta((m) => ({ ...m, sentMore: cur }))
    queue({ description_more: add }, true)
  }, [form.more, meta.sentMore, queue])

  // ── step navigation ──
  const step = Math.min(meta.step, STEPS.length - 1)
  const leave = async () => {
    const k = STEPS[step]
    if (k === 'email') {
      const ok = await saveEmail()
      if (!ok) return false
    }
    if (k === 'details') saveMore()
    return true
  }
  const go = async (to: number) => {
    if (to === step) return
    if (!(await leave())) return
    setDir(to > step ? 1 : -1)
    setMeta((m) => ({ ...m, step: Math.max(0, Math.min(STEPS.length - 1, to)) }))
    document.getElementById('req-top')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  const hasTime = !!form.requested_at || form.time_chips.length > 0 || !!form.time_other.trim()
  const hasEmail = !!meta.sentEmail

  const finish = async () => {
    if (!(await leave())) return
    setFinishing(true)
    try {
      await flush()
      await send({ complete: true })
      patchTicket({ completed: true })
      onTicket({ ...tk, completed: true })
      setDone(true)
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    } catch {
      /* banner / save state shows the problem */
    } finally {
      setFinishing(false)
    }
  }

  // ── presence: ping every 20 s while the client was active in the last 60 s; "left" on hide ──
  const active = useRef(Date.now())
  useEffect(() => {
    if (done || blocked) return
    const mark = () => { active.current = Date.now() }
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'input'] as const
    evs.forEach((e) => window.addEventListener(e, mark, { passive: true }))
    const ping = (left = false) => api('ping', { number: tk.number, token: tk.token, ...(left ? { left: true } : {}) }, { keepalive: left }).catch(() => {})
    void ping()
    const id = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - active.current < 60_000) void ping()
    }, 20_000)
    const hide = () => {
      if (Object.keys(patch.current).length) {
        // last chance: send unsaved changes with keepalive
        void api('update', { ...base, ...patch.current }, { keepalive: true }).catch(() => {})
        patch.current = {}
      }
      void ping(true)
    }
    const vis = () => {
      if (document.visibilityState === 'hidden') hide()
      else { active.current = Date.now(); void ping() }
    }
    window.addEventListener('pagehide', hide)
    document.addEventListener('visibilitychange', vis)
    return () => {
      evs.forEach((e) => window.removeEventListener(e, mark))
      clearInterval(id)
      window.removeEventListener('pagehide', hide)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [done, blocked, tk.number, tk.token, base])

  if (done) return <Thanks tk={tk} email={meta.sentEmail} onAddEmail={() => { setDone(false); setMeta((m) => ({ ...m, step: 0 })) }} />

  const pct = ((step + 1) / STEPS.length) * 100
  const variants = {
    enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 40 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -40 }),
  }

  return (
    <div className="wiz" id="req-top">
      <header className="wiz__head">
        <div className="wiz__ok">
          <CheckDraw size={44} />
          <div>
            <h1 className="h2 wiz__title">{r.accepted}</h1>
            <p className="wiz__num">{r.number}: <b>{tk.number}</b></p>
          </div>
        </div>
        <p className="wiz__lead">{r.lead}</p>
        {(tk.summary || tk.price != null) && (
          <div className="wiz__sum">
            <span className="wiz__sumK">{r.summary}</span>
            {tk.summary && <span className="wiz__sumT">{tk.summary}</span>}
            {tk.price != null && <span className="wiz__sumP">{t.form.estimate}: {money(tk.price, l)}</span>}
            {tk.urgent && <span className="badge badge--urgent">{t.form.urgent}</span>}
            {tk.price != null && <PriceTerms className="wiz__terms" />}
          </div>
        )}
      </header>

      <AnimatePresence>
        {blocked && (
          <motion.p className="formerr" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <IAlert size={18} /> {blocked === 'locked' ? r.locked : r.denied}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="wiz__bar">
        <div className="wiz__progress" role="progressbar" aria-label={r.progressLabel} aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-valuetext={r.progress(step + 1, STEPS.length)}>
          <motion.span className="wiz__fill" initial={false} animate={{ width: `${pct}%` }} transition={tween} />
        </div>
        <div className="wiz__meta">
          <span>{r.progress(step + 1, STEPS.length)} · {r.steps[step]}</span>
          <SaveState s={save} />
        </div>
        <ol className="wiz__steps" aria-label={r.progressLabel}>
          {STEPS.map((k, i) => (
            <li key={k}>
              <motion.button type="button" whileTap={{ scale: 0.97 }} className={`wiz__dot ${i === step ? 'is-cur' : ''} ${i < step ? 'is-past' : ''}`} onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}>
                <span className="wiz__dotN">{i < step ? <ICheck size={14} /> : i + 1}</span>
                <span className="wiz__dotL">{r.steps[i]}</span>
              </motion.button>
            </li>
          ))}
        </ol>
      </div>

      <div className="wiz__stage">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={step} className="card wiz__card" custom={dir} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: reduce ? 0.01 : 0.26, ease: [0.22, 1, 0.36, 1] }}>
            {STEPS[step] === 'email' && <EmailCard form={form} set={set} meta={meta} err={emailErr} setErr={setEmailErr} busy={emailBusy} onSave={saveEmail} photos={photosProps} />}
            {STEPS[step] === 'time' && <TimeCard trade={tk.trade} form={form} set={set} />}
            {STEPS[step] === 'address' && <AddressCard form={form} set={set} />}
            {STEPS[step] === 'access' && <AccessCard d={form.details} setD={setD} />}
            {STEPS[step] === 'details' && <DetailsCard form={form} set={set} d={form.details} setD={setD} photos={photosProps} onMoreBlur={saveMore} />}
            {STEPS[step] === 'contact' && <ContactCard d={form.details} setD={setD} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* nudges on the last card: e-mail and time are what we most want */}
      {step === STEPS.length - 1 && (!hasEmail || !hasTime) && (
        <div className="nudges">
          {!hasEmail && <Nudge icon={<IMail size={20} />} text={r.nudge.email} cta={r.nudge.go} onClick={() => go(0)} />}
          {!hasTime && <Nudge icon={<ICalendar size={20} />} text={r.nudge.time} cta={r.nudge.go} onClick={() => go(1)} />}
        </div>
      )}

      <div className="wiz__nav">
        {step > 0 && (
          <Btn variant="light" icon={<IBack size={20} />} onClick={() => go(step - 1)} aria-label={t.common.back}>
            <span className="wiz__backTxt">{t.common.back}</span>
          </Btn>
        )}
        {step < STEPS.length - 1 ? (
          <Btn variant="dark" className="wiz__next" iconEnd onClick={() => go(step + 1)} loading={emailBusy}>
            {t.common.next}
          </Btn>
        ) : (
          <Btn variant="primary" className="wiz__next" size="lg" onClick={finish} loading={finishing} disabled={!!blocked}>
            {finishing ? r.finishing : r.done}
          </Btn>
        )}
      </div>
      {step < STEPS.length - 1 && (
        <div className="wiz__finish">
          <button type="button" className="linkbtn" onClick={finish} disabled={finishing || !!blocked}>{r.done}</button>
        </div>
      )}
    </div>
  )
}

function SaveState({ s }: { s: Save }) {
  const t = useT()
  return (
    <span className="savestate" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {s !== 'idle' && (
          <motion.span key={s} className={`savestate__in is-${s}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16 }}>
            {s === 'saving' ? <span className="savestate__dot" /> : s === 'saved' ? <ICheck size={14} /> : <IAlert size={14} />}
            {s === 'saving' ? t.req.saving : s === 'saved' ? t.req.saved : t.req.saveErr}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

function Nudge({ icon, text, cta, onClick }: { icon: ReactNode; text: string; cta: string; onClick: () => void }) {
  return (
    <motion.div className="nudge" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={tween}>
      <span className="nudge__ico">{icon}</span>
      <p>{text}</p>
      <button type="button" className="linkbtn" onClick={onClick}>{cta}</button>
    </motion.div>
  )
}

function CardHead({ q, why }: { q: string; why?: string }) {
  return (
    <div className="qhead">
      <h2 className="qhead__q">{q}</h2>
      {why && <p className="qhead__why">{why}</p>}
    </div>
  )
}

type SetF = <K extends keyof Form>(k: K, v: Form[K], toServer?: Record<string, unknown>, now?: boolean) => void
type SetD = <K extends keyof Details>(k: K, v: Details[K]) => void

// ───────────────────────── cards ─────────────────────────
function EmailCard({ form, set, meta, err, setErr, busy, onSave, photos }: { form: Form; set: SetF; meta: Meta; err: boolean; setErr: (v: boolean) => void; busy: boolean; onSave: () => Promise<boolean>; photos: PhotosProps }) {
  const t = useT()
  const e = t.req.email
  const changed = form.email.trim() && form.email.trim().toLowerCase() !== meta.sentEmail.toLowerCase()
  return (
    <>
      <CardHead q={e.q} why={e.why} />
      <div className="qbody">
        <Field
          label={e.label}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={form.email}
          onChange={(ev) => { set('email', ev.target.value); if (err) setErr(false) }}
          onBlur={() => void onSave()}
          onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); void onSave() } }}
          placeholder="jan@example.com"
          error={err && e.err}
        />
        <AnimatePresence initial={false}>
          {changed ? (
            <motion.div key="btn" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <Btn variant="light" icon={<IMail size={18} />} onClick={() => void onSave()} loading={busy}>{e.save}</Btn>
            </motion.div>
          ) : meta.sentEmail ? (
            <motion.p key="sent" className="okmsg" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <ICheck size={18} /> {e.sent(meta.sentEmail)}
            </motion.p>
          ) : null}
        </AnimatePresence>
        <Field
          label={e.name}
          optional={t.common.optional}
          autoComplete="given-name"
          value={form.client_name}
          onChange={(ev) => set('client_name', ev.target.value, { client_name: ev.target.value.trim() })}
          placeholder={e.namePh}
          maxLength={80}
        />
        <div className="qsub">
          <h3 className="qsub__q">{e.photos}</h3>
          <p className="qsub__why">{e.photosWhy}</p>
          <Photos {...photos} />
        </div>
      </div>
    </>
  )
}

// ───────────────────────── photos (previews, progress, remove before upload) ─────────────────────────
type PhotosProps = { saved: string[]; uploads: Upload[]; batch: { total: number; done: number }; err: boolean; full: boolean; onAdd: (f: FileList | null) => void; onDrop: (id: string) => void }
function Photos({ saved, uploads, batch, err, full, onAdd, onDrop }: PhotosProps) {
  const t = useT()
  const x = t.req.details
  const fileRef = useRef<HTMLInputElement>(null)
  const total = saved.length + uploads.filter((u) => u.state !== 'err').length
  const busy = uploads.some((u) => u.state === 'up' || u.state === 'wait')
  return (
    <div className="photos-wrap">
      <ul className="photos">
        <AnimatePresence initial={false}>
          {saved.map((p, i) => (
            <motion.li key={`s${i}`} layout className="photos__item" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={tween}>
              <img src={p} alt="" />
              <motion.span className="photos__ok" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...tween, delay: 0.1 }}><ICheck size={14} /></motion.span>
            </motion.li>
          ))}
          {uploads.map((u) => (
            <motion.li key={u.id} layout className={`photos__item is-${u.state}`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={tween}>
              {u.thumb ? <img src={u.thumb} alt="" /> : <ICamera size={22} />}
              {u.state === 'up' && <span className="photos__spin" aria-label={x.uploading} />}
              {u.state !== 'up' && (
                <motion.button type="button" whileTap={{ scale: 0.92 }} className="photos__x" onClick={() => onDrop(u.id)} aria-label={x.remove}>
                  <IClose size={14} />
                </motion.button>
              )}
              {u.state === 'err' && <span className="photos__bad"><IAlert size={16} /></span>}
            </motion.li>
          ))}
        </AnimatePresence>
        {!full && total < MAX_PHOTOS && (
          <motion.li layout>
            <motion.label whileTap={{ scale: 0.97 }} className="photos__add">
              <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { onAdd(e.target.files); e.target.value = '' }} />
              <ICamera size={26} />
              <span>{x.addPhoto}</span>
            </motion.label>
          </motion.li>
        )}
      </ul>
      <div className="photos__status" aria-live="polite">
        {busy ? (
          <p className="photos__progress">
            <span className="photos__bar"><motion.span initial={{ width: 0 }} animate={{ width: `${((batch.done + 0.5) / Math.max(1, batch.total)) * 100}%` }} transition={{ duration: 0.4 }} /></span>
            <span>{x.uploadingN(Math.min(batch.total, batch.done + 1), Math.max(1, batch.total))}</span>
          </p>
        ) : err ? (
          <p className="field__err"><IAlert size={16} /> {x.photoErr}</p>
        ) : total >= MAX_PHOTOS || full ? (
          <p className="field__hint">{x.limit}</p>
        ) : (
          <p className="field__hint">{x.photoHint} · {t.req.email.photosCount(total, MAX_PHOTOS)}</p>
        )}
      </div>
    </div>
  )
}

function TimeCard({ trade, form, set }: { trade: string | null; form: Form; set: SetF }) {
  const t = useT()
  const tm = t.req.time
  const l = t.code
  const [slots, setSlots] = useState<Slots | null | 'error'>(null)
  const [day, setDay] = useState<string>('')
  const [showOther, setShowOther] = useState(false)

  useEffect(() => {
    const c = new AbortController()
    const k = `mk.slots.${trade ?? 'any'}`
    const cached = store.get<{ at: number; d: Slots }>(k, true)
    if (cached && Date.now() - cached.at < 60_000) { setSlots(cached.d); return }
    api<Slots>('slots', { trade }, { signal: c.signal })
      .then((d) => { setSlots(d); store.set(k, { at: Date.now(), d }, true) })
      .catch((e) => { if ((e as Error).name !== 'AbortError') setSlots('error') })
    return () => c.abort()
  }, [trade])

  const data = slots && slots !== 'error' ? slots : null
  const publicMasters = (data?.masters ?? []).filter((m) => m.public)
  const chooseMaster = publicMasters.length > 2
  const mid = chooseMaster ? form.preferred_master_id : ''
  const days = useMemo(() => {
    if (!data) return []
    const map = new Map(data.days.map((d) => [d.date, d.slots.filter((s) => !mid || s.masters.includes(mid))]))
    const out: { date: string; slots: Slots['days'][number]['slots'] }[] = []
    const start = new Date()
    for (let i = 0; i < 14; i++) {
      const d = ymdWarsaw(new Date(start.getTime() + i * 86400e3))
      out.push({ date: d, slots: map.get(d) ?? [] })
    }
    return out
  }, [data, mid])
  const anySlots = days.some((d) => d.slots.length)
  const curDay = day && days.find((d) => d.date === day)?.slots.length ? day : (form.requested_at && days.find((d) => d.slots.some((s) => s.start === form.requested_at))?.date) || days.find((d) => d.slots.length)?.date || ''
  const daySlots = days.find((d) => d.date === curDay)?.slots ?? []
  const fmtDay = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(l === 'pl' ? 'pl-PL' : l === 'ru' ? 'ru-RU' : 'en-GB', { timeZone: 'UTC', ...o }).format(dayDate(d))

  const pickSlot = (start: string) => {
    const v = form.requested_at === start ? '' : start
    set('requested_at', v, { requested_at: v || null }, true)
  }
  const pickMaster = (id: string) => {
    set('preferred_master_id', id, { preferred_master_id: id }, true)
    // a chosen slot this master can't take is dropped
    if (id && form.requested_at) {
      const ok = data?.days.some((d) => d.slots.some((s) => s.start === form.requested_at && s.masters.includes(id)))
      if (!ok) set('requested_at', '', { requested_at: null }, true)
    }
  }
  const prefText = (chips: string[], other: string) => [...chips, other.trim()].filter(Boolean).join(', ')
  const toggleChip = (c: string) => {
    const next = form.time_chips.includes(c) ? form.time_chips.filter((x) => x !== c) : [...form.time_chips, c]
    set('time_chips', next, { preferred_time: prefText(next, form.time_other) })
  }

  const fallback = (
    <div className="qbody">
      <div className="chips" role="group" aria-label={tm.fallbackQ}>
        {tm.chips.map((c) => <Chip key={c} on={form.time_chips.includes(c)} onClick={() => toggleChip(c)}>{c}</Chip>)}
      </div>
      <Field label={tm.other} optional={t.common.optional} value={form.time_other} onChange={(e) => set('time_other', e.target.value, { preferred_time: prefText(form.time_chips, e.target.value) })} placeholder={tm.otherPh} maxLength={120} />
    </div>
  )

  if (slots === null) return (<><CardHead q={tm.q} /><LineLoader label={tm.loading} /></>)
  if (!anySlots) return (<><CardHead q={tm.fallbackQ} why={tm.fallbackWhy} />{fallback}</>)

  return (
    <>
      <CardHead q={tm.q} why={tm.why} />
      <div className="qbody">
        {chooseMaster && (
          <div className="field">
            <span className="field__label">{tm.masterQ}</span>
            <div className="mpick">
              <MasterOpt on={!mid} onClick={() => pickMaster('')} title={tm.anyMaster} sub={tm.anyMasterNote} />
              {publicMasters.map((m) => <MasterOpt key={m.id} m={m} on={mid === m.id} onClick={() => pickMaster(m.id)} />)}
            </div>
          </div>
        )}
        <div className="field">
          <span className="field__label">{t.req.pickDay}</span>
          <div className="days" role="listbox" aria-label={t.req.pickDay}>
            {days.map((d) => {
              const on = d.date === curDay
              return (
                <motion.button key={d.date} type="button" role="option" aria-selected={on} whileTap={d.slots.length ? { scale: 0.97 } : undefined} disabled={!d.slots.length} className={`day ${on ? 'is-on' : ''}`} onClick={() => setDay(d.date)}>
                  {on && <motion.span layoutId="day-pill" className="day__pill" transition={tween} />}
                  <span className="day__w">{fmtDay(d.date, { weekday: 'short' })}</span>
                  <span className="day__n">{fmtDay(d.date, { day: 'numeric' })}</span>
                  <span className="day__m">{fmtDay(d.date, { month: 'short' })}</span>
                </motion.button>
              )
            })}
          </div>
        </div>
        <div className="field">
          <span className="field__label">{t.req.pickTime}</span>
          {daySlots.length ? (
            <div className="slots">
              {daySlots.map((s) => {
                const on = form.requested_at === s.start
                return (
                  <motion.button key={s.start} type="button" whileTap={{ scale: 0.97 }} className={`slot ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => pickSlot(s.start)}>
                    <IClock size={16} /> {warsawTime(s.start, l)}–{warsawTime(s.end, l)}
                  </motion.button>
                )
              })}
            </div>
          ) : (
            <p className="muted">{t.req.noSlots}</p>
          )}
          <p className="field__hint">{tm.window(Math.round((data?.window_min ?? 120) / 60))}</p>
        </div>
        <AnimatePresence initial={false}>
          {form.requested_at && (
            <motion.p key="chosen" className="okmsg" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <ICheck size={18} /> {tm.chosen}: {new Intl.DateTimeFormat(l === 'pl' ? 'pl-PL' : l === 'ru' ? 'ru-RU' : 'en-GB', { timeZone: 'Europe/Warsaw', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(form.requested_at))}
            </motion.p>
          )}
        </AnimatePresence>
        <button type="button" className="linkbtn" onClick={() => setShowOther((v) => !v)} aria-expanded={showOther}>{t.req.otherTime}</button>
        <AnimatePresence initial={false}>
          {showOther && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
              {fallback}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

function MasterOpt({ m, on, onClick, title, sub }: { m?: SlotMaster; on: boolean; onClick: () => void; title?: string; sub?: string }) {
  const t = useT()
  const l = t.code
  const tm = t.req.time
  const mt = m?.title ? (typeof m.title === 'string' ? m.title : m.title[l] || m.title.pl || '') : ''
  return (
    <motion.button type="button" whileTap={{ scale: 0.97 }} className={`mopt ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={onClick}>
      <span className="mopt__img">
        {m?.avatar ? <img src={m.avatar} alt="" width={56} height={56} loading="lazy" /> : <IUser size={26} />}
      </span>
      <span className="mopt__body">
        <b className="mopt__name">{m ? m.name : title}</b>
        {m ? (
          <>
            {mt && <span className="mopt__title">{mt}</span>}
            <span className="mopt__meta">
              {m.rating_avg != null && m.rating_count > 0 ? <><Stars value={m.rating_avg} size={14} /> {m.rating_avg.toFixed(1)}</> : <span className="badge">{tm.noRating}</span>}
              <span>· {tm.jobs(m.jobs_done)}</span>
            </span>
            {m.languages?.length > 0 && (
              <span className="mopt__langs" aria-label={tm.langs}>
                {m.languages.map((lg) => <Flag key={lg} lang={lg} ui={l} />)}
              </span>
            )}
          </>
        ) : (
          <span className="mopt__title">{sub}</span>
        )}
      </span>
      <AnimatePresence>{on && <motion.span className="mopt__check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={tween}><ICheck size={16} /></motion.span>}</AnimatePresence>
    </motion.button>
  )
}

function AddressCard({ form, set }: { form: Form; set: SetF }) {
  const t = useT()
  const a = t.req.address
  const opts = [
    { value: 'warszawa', label: a.warsaw, group: a.warsaw },
    ...SUBURBS.map((c) => ({ value: c.slug, label: c.name, group: a.suburbs })),
    { value: 'inna', label: a.otherCity, group: a.suburbs },
  ]
  const addr = (street: string, other: string, city: string) => [street.trim(), city === 'inna' ? other.trim() : ''].filter(Boolean).join(', ')
  return (
    <>
      <CardHead q={a.q} why={a.why} />
      <div className="qbody">
        <SheetSelect
          label={a.city}
          value={form.city}
          placeholder={a.chooseCity}
          options={opts}
          groups={[a.warsaw, a.suburbs]}
          onChange={(v) => {
            set('city', v, { city: v, ...(v !== 'warszawa' ? { district: '' } : {}), address: addr(form.street, form.other_city, v) }, true)
            if (v !== 'warszawa') set('district', '')
          }}
        />
        <AnimatePresence initial={false}>
          {form.city === 'warszawa' && (
            <motion.div key="d" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <SheetSelect label={a.district} value={form.district} placeholder={a.chooseDistrict} options={(WARSAW?.districts ?? []).map((d) => ({ value: d.slug, label: d.name }))} onChange={(v) => set('district', v, { district: v }, true)} />
            </motion.div>
          )}
          {form.city === 'inna' && (
            <motion.div key="o" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <Field label={a.otherCity} value={form.other_city} onChange={(e) => set('other_city', e.target.value, { address: addr(form.street, e.target.value, form.city) })} placeholder={a.otherCityPh} autoComplete="address-level2" maxLength={80} />
            </motion.div>
          )}
        </AnimatePresence>
        <Field label={a.street} value={form.street} onChange={(e) => set('street', e.target.value, { address: addr(e.target.value, form.other_city, form.city) })} placeholder={a.streetPh} autoComplete="street-address" maxLength={140} />
        <Field
          label={a.postal}
          optional={t.common.optional}
          value={form.postal_code}
          onChange={(e) => {
            let v = e.target.value.replace(/[^\d-]/g, '').slice(0, 6)
            if (/^\d{3}$/.test(v) && v.length > form.postal_code.length) v = `${v.slice(0, 2)}-${v.slice(2)}`
            set('postal_code', v, { postal_code: v })
          }}
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="00-000"
          className="field--short"
        />
      </div>
    </>
  )
}

const opts = (m: Record<string, string>) => Object.entries(m).map(([value, label]) => ({ value, label }))

function AccessCard({ d, setD }: { d: Details; setD: SetD }) {
  const t = useT()
  const a = t.req.access
  const flat = !d.property || d.property === 'mieszkanie' || d.property === 'biuro' || d.property === 'lokal'
  return (
    <>
      <CardHead q={a.q} why={a.why} />
      <div className="qbody">
        <ChipGroup name="property" label={a.property} options={opts(a.propertyOpts)} value={d.property ?? ''} onChange={(v: string) => setD('property', v || undefined)} />
        <AnimatePresence initial={false}>
          {flat && (
            <motion.div key="floor" className="qrow" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <div className="field">
                <span className="field__label">{a.floor}</span>
                <Stepper value={d.floor ?? 0} onChange={(n) => setD('floor', n)} min={0} max={60} unit={(d.floor ?? 0) === 0 ? a.ground : ''} label={a.floor} minusLabel={t.form.minus} plusLabel={t.form.plus} />
              </div>
              <YesNo label={a.elevator} value={d.elevator ?? null} onChange={(v) => setD('elevator', v)} yes={t.common.yes} no={t.common.no} />
            </motion.div>
          )}
        </AnimatePresence>
        <ChipGroup name="parking" label={a.parking} options={opts(a.parkingOpts)} value={d.parking ?? ''} onChange={(v: string) => setD('parking', v || undefined)} />
        <ChipGroup name="access" label={a.access} options={opts(a.accessOpts)} value={d.access ?? ''} onChange={(v: string) => setD('access', v || undefined)} />
        <Field label={a.note} optional={t.common.optional} value={d.access_note ?? ''} onChange={(e) => setD('access_note', e.target.value)} placeholder={a.notePh} maxLength={200} />
        <ChipGroup name="who" label={a.who} options={opts(a.whoOpts)} value={d.who_present ?? ''} onChange={(v: string) => setD('who_present', v || undefined)} />
      </div>
    </>
  )
}

function DetailsCard({ form, set, d, setD, photos, onMoreBlur }: {
  form: Form
  set: SetF
  d: Details
  setD: SetD
  photos: PhotosProps
  onMoreBlur: () => void
}) {
  const t = useT()
  const x = t.req.details
  return (
    <>
      <CardHead q={x.q} why={x.why} />
      <div className="qbody">
        <div className="field">
          <label className="field__label" htmlFor="more">{x.more}</label>
          <div className="ta">
            <textarea id="more" rows={3} value={form.more} onChange={(e) => set('more', e.target.value)} onBlur={onMoreBlur} placeholder={x.morePh} maxLength={1400} />
          </div>
        </div>
        <div className="field">
          <span className="field__label">{x.photos}</span>
          <Photos {...photos} />
        </div>
        <ChipGroup name="age" label={x.age} options={opts(x.ageOpts)} value={d.age_of_installation ?? ''} onChange={(v: string) => setD('age_of_installation', v || undefined)} />
        <ChipGroup name="materials" label={x.materials} options={opts(x.materialsOpts)} value={d.materials ?? ''} onChange={(v: string) => setD('materials', v || undefined)} />
      </div>
    </>
  )
}

function ContactCard({ d, setD }: { d: Details; setD: SetD }) {
  const t = useT()
  const c = t.req.contact
  return (
    <>
      <CardHead q={c.q} why={c.why} />
      <div className="qbody">
        <ChipGroup name="pref" label={c.pref} options={opts(c.prefOpts)} value={d.contact_pref ?? ''} onChange={(v: string) => setD('contact_pref', v || undefined)} />
        <ChipGroup name="call" label={c.callTime} options={opts(c.callOpts)} value={d.best_call_time ?? ''} onChange={(v: string) => setD('best_call_time', v || undefined)} />
        <Check checked={!!d.invoice} onChange={(v) => setD('invoice', v)}>{c.invoice}</Check>
        <AnimatePresence initial={false}>
          {d.invoice && (
            <motion.div key="nip" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <Field label={c.nip} value={d.nip ?? ''} onChange={(e) => setD('nip', e.target.value.replace(/[^\d-]/g, '').slice(0, 13))} inputMode="numeric" placeholder="000-000-00-00" className="field--short" />
            </motion.div>
          )}
        </AnimatePresence>
        <ChipGroup name="source" label={c.source} options={opts(c.sourceOpts)} value={d.source ?? ''} onChange={(v: string) => setD('source', v || undefined)} />
      </div>
    </>
  )
}

// ───────────────────────── thank-you ─────────────────────────
function Thanks({ tk, email, onAddEmail }: { tk: OpenTicket; email: string; onAddEmail: () => void }) {
  const t = useT()
  const th = t.req.thanks
  const l = t.code
  const live = useLive()
  const [cb, setCb] = useState<string>('')
  useEffect(() => {
    const c = callbackTime(live.office_hours, live.callback_minutes)
    setCb(c.kind === 'soon' ? t.callback.soon(c.minutes) : c.kind === 'later' ? t.callback.later(c.offset, c.day, c.from) : t.callback.unknown)
  }, [live.office_hours, live.callback_minutes, t])
  return (
    <motion.div className="thanks" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="card thanks__card">
        <CheckDraw size={84} className="thanks__check" />
        <h1 className="h1 thanks__title">{th.title}</h1>
        <p className="lead">{cb}</p>
        <p className="thanks__num">{t.req.number}: <b>{tk.number}</b></p>
        {email ? (
          <p className="okmsg"><IMail size={18} /> {th.link(email)}</p>
        ) : (
          <div className="nudge">
            <span className="nudge__ico"><IMail size={20} /></span>
            <p>{th.noEmail}</p>
            <button type="button" className="linkbtn" onClick={onAddEmail}>{th.addEmail}</button>
          </div>
        )}
      </div>
      <div className="card thanks__next">
        <h2 className="h3">{th.next}</h2>
        <ol className="thanks__steps">
          {th.steps.map((s, i) => (
            <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }}>
              <span className="thanks__n">{i + 1}</span>
              {s}
            </motion.li>
          ))}
        </ol>
      </div>
      <div className="req__btns">
        <BtnLink to={`${P.status[l]}?n=${encodeURIComponent(tk.number)}${tk.view ? `&t=${encodeURIComponent(tk.view)}` : ''}`} variant="primary" size="lg" iconEnd>{th.status}</BtnLink>
        <BtnLink to={P.home[l]} variant="light">{th.newReq}</BtnLink>
      </div>
    </motion.div>
  )
}
