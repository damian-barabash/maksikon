import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Crumbs } from '../components/page-bits'
import { Stars } from '../components/sections'
import Seo from '../components/Seo'
import { IAlert, ICalendar, ICheck, IClose, IPin, ITag, IUser } from '../components/icons'
import { Btn, Field, Sheet, spring, useToast } from '../components/ui'
import { useT } from '../i18n'
import { ApiError, rpc, type TicketStatus } from '../lib/api'
import { fmtDate, money } from '../lib/format'
import { P } from '../lib/paths'
import { lastNumber, store } from '../lib/storage'

const FLOW = ['new', 'contacted', 'scheduled', 'en_route', 'in_progress', 'done'] as const
const NUM_RE = /^MK-\d{4}-\d{4,}$/
const SK = 'mk.status'

const titleOf = (v: Record<string, string> | string | null | undefined, l: string) => (!v ? '' : typeof v === 'string' ? v : v[l] || v.pl || '')

export default function Status() {
  const t = useT()
  const s = t.status
  const l = t.code
  const toast = useToast()
  const [params] = useSearchParams()
  const [num, setNum] = useState('')
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [data, setData] = useState<TicketStatus | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [cancelBusy, setCancelBusy] = useState(false)
  const [cancelErr, setCancelErr] = useState<string | null>(null)
  const pinRef = useRef<HTMLInputElement>(null)

  // prefill: ?n= → last ticket on this device; restore a session lookup
  useEffect(() => {
    const saved = store.get<{ n: string; p: string }>(SK, true)
    const n = (params.get('n') || saved?.n || lastNumber() || '').toUpperCase()
    if (n) setNum(n)
    if (saved && saved.n === n) {
      setPin(saved.p)
      void check(saved.n, saved.p, true)
    } else if (n) setTimeout(() => pinRef.current?.focus(), 200)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function check(n = num, p = pin, silent = false) {
    const nn = n.trim().toUpperCase()
    if (!NUM_RE.test(nn) || !/^\d{6}$/.test(p.trim())) {
      if (!silent) setErr('format')
      return
    }
    setBusy(true)
    setErr(null)
    try {
      const r = await rpc<TicketStatus | { error: string }>('public_ticket_status', { p_number: nn, p_pin: p.trim() })
      if ('error' in r) throw new ApiError(r.error)
      setData(r)
      store.set(SK, { n: nn, p: p.trim() }, true)
    } catch (e) {
      const code = e instanceof ApiError ? e.code : 'network'
      setErr(code === 'http' ? 'server' : code)
      if (code === 'bad_pin' || code === 'locked') store.del(SK, true)
    } finally {
      setBusy(false)
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    void check()
  }

  async function cancel() {
    if (!data) return
    setCancelBusy(true)
    setCancelErr(null)
    try {
      const r = await rpc<{ ok?: boolean; error?: string }>('public_ticket_cancel', { p_number: data.number, p_pin: pin.trim(), p_reason: reason.trim() })
      if (r.error) throw new ApiError(r.error)
      setCancelOpen(false)
      toast(s.cancelled)
      await check(data.number, pin, true)
    } catch (e) {
      const c = e instanceof ApiError ? e.code : 'network'
      setCancelErr(c === 'too_late' ? s.too_late : c === 'denied' ? s.denied : s.errors.server)
    } finally {
      setCancelBusy(false)
    }
  }

  const reset = () => {
    setData(null)
    setPin('')
    store.del(SK, true)
  }

  const crumbs = [{ name: t.landing.crumbsHome, path: P.home[l] }, { name: s.title, path: P.status[l] }]
  const cancelled = data?.status === 'cancelled'
  const idx = data ? FLOW.indexOf(data.status as (typeof FLOW)[number]) : -1
  const when = (st: string) => data?.history.filter((h) => h.to === st).at(-1)?.at ?? (st === 'new' ? data?.created_at : undefined)

  return (
    <>
      <Seo title={`${s.metaTitle} | Maksikon`} description={s.metaDesc} path={P.status[l]} />
      <section className="section section--first">
        <div className="wrap wrap--narrow">
          <Crumbs items={crumbs} />
          <h1 className="h1">{s.title}</h1>
          <AnimatePresence mode="wait" initial={false}>
            {!data ? (
              <motion.form key="form" className="card stform" onSubmit={submit} noValidate initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
                <p className="lead">{s.lead}</p>
                <div className="stform__row">
                  <Field label={s.number} value={num} onChange={(e) => setNum(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))} placeholder={s.numberPh} autoComplete="off" autoCapitalize="characters" spellCheck={false} inputMode="text" error={err === 'not_found' && s.errors.not_found} />
                  <Field ref={pinRef} label={s.pin} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="••••••" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="stform__pin" error={err === 'bad_pin' && s.errors.bad_pin} />
                </div>
                <AnimatePresence>
                  {err && err !== 'not_found' && err !== 'bad_pin' && (
                    <motion.p className="formerr" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                      <IAlert size={18} /> {s.errors[err] ?? s.errors.server}
                    </motion.p>
                  )}
                </AnimatePresence>
                <Btn type="submit" variant="dark" size="lg" block loading={busy}>{busy ? s.checking : s.check}</Btn>
                <p className="field__hint">{s.noPin}</p>
              </motion.form>
            ) : (
              <motion.div key="res" className="st" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div className={`st__head card ${cancelled ? 'is-cancelled' : ''}`}>
                  <div className="st__top">
                    <span className="st__num">{data.number}</span>
                    {data.urgent && <span className="badge badge--urgent">{s.urgent}</span>}
                  </div>
                  <p className="st__name">{s.names[data.status]}</p>
                  <p className="st__desc">{s.desc[data.status]}</p>
                  <div className="st__facts">
                    <p><ICalendar size={18} /> <span><b>{s.visit}:</b> {data.scheduled_at ? fmtDate(data.scheduled_at, l, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : s.notScheduled}</span></p>
                    {data.agreed_price != null ? (
                      <p><ITag size={18} /> <span><b>{s.price}:</b> {money(data.agreed_price, l)}</span></p>
                    ) : data.estimate?.low != null && data.estimate.high != null ? (
                      <p><ITag size={18} /> <span><b>{s.estimate}:</b> {money(data.estimate.low, l)} – {money(data.estimate.high, l)}</span></p>
                    ) : null}
                    {data.address && <p><IPin size={18} /> <span><b>{s.address}:</b> {data.address}</span></p>}
                  </div>
                </div>

                {!cancelled && (
                  <div className="card st__box">
                    <h2 className="h3">{s.timeline}</h2>
                    <ol className="tl">
                      {FLOW.map((st, i) => {
                        const done = i <= idx
                        const cur = i === idx
                        const at = done ? when(st) : undefined
                        return (
                          <motion.li key={st} className={`tl__item ${done ? 'is-done' : ''} ${cur ? 'is-cur' : ''}`} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                            <span className="tl__dot">{done && <ICheck size={14} />}</span>
                            <span className="tl__txt">
                              <b>{s.names[st]}</b>
                              {at && <small>{fmtDate(at, l)}</small>}
                            </span>
                          </motion.li>
                        )
                      })}
                    </ol>
                  </div>
                )}

                <div className="card st__box">
                  <h2 className="h3">{s.master}</h2>
                  {data.master ? (
                    <div className="mcard">
                      {data.master.avatar ? <img className="mcard__img" src={data.master.avatar} alt="" width={64} height={64} /> : <span className="mcard__img mcard__ph"><IUser size={28} /></span>}
                      <div>
                        <p className="mcard__name">{data.master.name}</p>
                        {titleOf(data.master.title, l) && <p className="mcard__title">{titleOf(data.master.title, l)}</p>}
                        {data.master.rating_avg != null && data.master.rating_count > 0 && (
                          <p className="mcard__rating"><Stars value={data.master.rating_avg} /> {data.master.rating_avg.toFixed(1)} · {t.masters.reviews(data.master.rating_count)}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="muted">{s.noMaster}</p>
                  )}
                </div>

                <div className="card st__box">
                  <h2 className="h3">{s.description}</h2>
                  <p className="st__text">{data.description}</p>
                  <p className="muted st__created">{s.created}: {fmtDate(data.created_at, l)}</p>
                </div>

                <div className="st__btns">
                  <Btn variant="light" onClick={() => check(data.number, pin, true)} loading={busy}>{s.refresh}</Btn>
                  <Btn variant="ghost" onClick={reset}>{s.other}</Btn>
                  {data.can_cancel && (
                    <Btn variant="ghost" className="st__cancel" icon={<IClose size={18} />} onClick={() => { setCancelErr(null); setCancelOpen(true) }}>{s.cancel}</Btn>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <Sheet
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title={s.cancelTitle}
        footer={
          <>
            <Btn variant="dark" block loading={cancelBusy} onClick={cancel} className="btn--danger">{s.cancelYes}</Btn>
            <Btn variant="light" block onClick={() => setCancelOpen(false)}>{s.cancelNo}</Btn>
          </>
        }
      >
        <p className="sheet__text">{s.cancelText}</p>
        <div className="field">
          <label className="field__label" htmlFor="creason">{s.cancelReason}</label>
          <div className="ta"><textarea id="creason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={s.cancelReasonPh} maxLength={300} /></div>
        </div>
        <AnimatePresence>
          {cancelErr && (
            <motion.p className="formerr" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={spring}>
              <IAlert size={18} /> {cancelErr}
            </motion.p>
          )}
        </AnimatePresence>
      </Sheet>
    </>
  )
}
