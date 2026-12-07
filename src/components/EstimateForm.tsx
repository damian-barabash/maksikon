import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useT } from '../i18n'
import { api, ApiError, type Estimate } from '../lib/api'
import { ceil10, floor10, money, unitLabel } from '../lib/format'
import { P } from '../lib/paths'
import { useLive } from '../lib/site-context'
import { saveTicket, store } from '../lib/storage'
import { IAlert, IArrow, IBolt, IChat, Stripes } from './icons'
import { Btn, Check, Chip, CountUp, FieldMsg, StripeLoader, Stepper, ease, spring, useToast } from './ui'

type EstState = { s: 'idle' } | { s: 'loading' } | { s: 'done'; d: Estimate } | { s: 'error' }
const DRAFT = 'mk.draft'

/** local recompute when the client sets the unknown volume: floor10(Σ qty·min + travel) – ceil10(Σ qty·max + travel) */
function calcRange(d: Estimate | null, qty: number | null, fee: number) {
  if (!d || d.fallback || !d.items?.length) return null
  if (!d.needs || qty == null) return d.low != null && d.high != null ? { low: d.low, high: d.high } : null
  let lo = 0, hi = 0, any = false
  for (const i of d.items) {
    if (i.unit_min == null) continue
    any = true
    const q = i.code === d.needs.code ? qty : i.qty
    lo += q * i.unit_min
    hi += q * (i.unit_max ?? i.unit_min)
  }
  const tf = d.travel_fee ?? fee
  return any ? { low: floor10(lo + tf), high: ceil10(hi + tf) } : null
}

/** "600 700 800" / "+48600700800" / "+380…" → E.164-ish string, or null when incomplete */
export function normPhone(v: string): string | null {
  const digits = v.replace(/\D/g, '')
  if (v.trim().startsWith('+')) return digits.length >= 9 && digits.length <= 15 ? `+${digits}` : null
  if (digits.length === 9) return `+48${digits}`
  if (digits.length === 11 && digits.startsWith('48')) return `+${digits}`
  if (digits.length === 13 && digits.startsWith('0048')) return `+${digits.slice(2)}`
  return null
}
const prettyPhone = (v: string) => {
  const d = v.replace(/\D/g, '')
  return !v.trim().startsWith('+') && d.length === 9 ? d.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3') : v
}

/** Step 1 — "Co się stało?" + phone + AI estimate → creates the ticket and opens the details page. */
export default function EstimateForm({ chips, title, idSuffix = '' }: { chips?: string[]; title?: string; idSuffix?: string }) {
  const t = useT()
  const f = t.form
  const live = useLive()
  const nav = useNavigate()
  const toast = useToast()
  const { hash } = useLocation()
  const fee = live.travel_fee ?? 50

  const [text, setText] = useState('')
  const [phone, setPhone] = useState('')
  const [consent, setConsent] = useState(false)
  const [est, setEst] = useState<EstState>({ s: 'idle' })
  const [qty, setQty] = useState<number | null>(null)
  const [err, setErr] = useState<{ text?: boolean; phone?: boolean; consent?: boolean; form?: string }>({})
  const [sending, setSending] = useState(false)
  const [hp, setHp] = useState('')
  const lastText = useRef('')
  const ctl = useRef<AbortController | null>(null)
  const pending = useRef<Promise<void> | null>(null)
  const latest = useRef<Estimate | null>(null)
  const qtyRef = useRef<number | null>(null)
  qtyRef.current = qty
  const rootRef = useRef<HTMLFormElement>(null)
  const taRef = useRef<HTMLTextAreaElement>(null)

  // restore a draft (e.g. after a failed send or navigation)
  useEffect(() => {
    const d = store.get<{ text: string; phone: string }>(DRAFT, true)
    if (d) {
      setText(d.text || '')
      setPhone(d.phone || '')
    }
  }, [])
  useEffect(() => {
    store.set(DRAFT, { text, phone }, true)
  }, [text, phone])
  useEffect(() => {
    if (hash === '#zgloszenie' && rootRef.current) {
      rootRef.current.scrollIntoView({ block: 'start' })
      setTimeout(() => taRef.current?.focus({ preventScroll: true }), 300)
    }
  }, [hash])

  const run = useCallback(
    (value: string) => {
      const q = value.trim()
      if (q.length < 5) return
      ctl.current?.abort()
      const c = new AbortController()
      ctl.current = c
      lastText.current = q
      setEst({ s: 'loading' })
      setQty(null)
      latest.current = null
      const p = api<Estimate>('estimate', { text: q, lang: t.code }, { signal: c.signal })
        .then((d) => {
          if (c.signal.aborted) return
          latest.current = d
          setEst({ s: 'done', d })
          const n = d.needs ? d.items?.find((i) => i.code === d.needs!.code) : null
          const q0 = n ? (n.qty_known ? n.qty : d.needs!.unit === 'm2' ? 20 : 1) : null
          qtyRef.current = q0
          setQty(q0)
        })
        .catch((e) => {
          if ((e as Error).name === 'AbortError') return
          setEst({ s: 'error' })
        })
      pending.current = p.then(() => {})
    },
    [t.code],
  )

  // auto-estimate after a 1.2 s typing pause (≥ 10 chars) — never per keystroke
  useEffect(() => {
    const q = text.trim()
    if (q.length < 10 || q === lastText.current) return
    const id = setTimeout(() => run(q), 1200)
    return () => clearTimeout(id)
  }, [text, run])
  useEffect(() => () => ctl.current?.abort(), [])

  const result = est.s === 'done' ? est.d : null
  const range = useMemo(() => calcRange(result, qty, fee), [result, qty, fee])

  const addChip = (c: string) => {
    const cur = text.trim()
    const next = !cur ? c : cur.toLowerCase().includes(c.toLowerCase()) ? cur : `${cur.replace(/[.,;]$/, '')}, ${c.toLowerCase()}`
    setText(next)
    setErr((e) => ({ ...e, text: false }))
    taRef.current?.focus({ preventScroll: true })
  }

  // "Wyceń to" buttons on landing pages put a job into the description
  useEffect(() => {
    const on = (e: Event) => {
      const c = (e as CustomEvent<string>).detail
      if (!c) return
      setText((cur0) => {
        const cur = cur0.trim()
        return !cur ? c : cur.toLowerCase().includes(c.toLowerCase()) ? cur : `${cur.replace(/[.,;]$/, '')}, ${c.toLowerCase()}`
      })
      setErr((x) => ({ ...x, text: false }))
    }
    window.addEventListener('mk:prefill', on)
    return () => window.removeEventListener('mk:prefill', on)
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const desc = text.trim()
    const ph = normPhone(phone)
    const nextErr = { text: desc.length < 5, phone: !ph, consent: !consent }
    setErr(nextErr)
    if (nextErr.text || nextErr.phone || nextErr.consent) {
      const first = nextErr.text ? 'textarea' : nextErr.phone ? 'input[type=tel]' : 'input[type=checkbox]'
      rootRef.current?.querySelector<HTMLElement>(first)?.focus()
      return
    }
    setSending(true)
    // wait for an in-flight estimate (max 6 s) so the ticket carries the items
    if (est.s === 'loading' && pending.current) await Promise.race([pending.current, new Promise((r) => setTimeout(r, 6000))])
    else if (est.s === 'idle' && desc.length >= 10 && desc !== lastText.current) {
      run(desc)
      await Promise.race([pending.current, new Promise((r) => setTimeout(r, 6000))])
    }
    const d = latest.current
    const q = qtyRef.current
    const items = d?.items?.map((i) => ({ code: i.code, qty: d.needs && i.code === d.needs.code && q != null ? q : i.qty })) ?? []
    const rr = calcRange(d, q, fee)
    try {
      const r = await api<{ number: string; token: string }>('ticket', {
        description: desc,
        phone: ph,
        lang: t.code,
        items,
        urgent: !!d?.urgent,
        trade: d?.trade ?? null,
        summary: d?.summary ?? null,
        consent: true,
        hp,
      })
      saveTicket({ number: r.number, token: r.token, trade: d?.trade ?? null, created: Date.now(), summary: d?.summary, low: rr?.low ?? null, high: rr?.high ?? null, urgent: !!d?.urgent })
      store.del(DRAFT, true)
      toast(f.sentToast)
      nav(`${P.request[t.code]}?n=${encodeURIComponent(r.number)}`)
    } catch (ex) {
      const code = ex instanceof ApiError ? ex.code : 'server'
      if (ex instanceof ApiError && code === 'validation') setErr({ text: ex.fields.includes('description'), phone: ex.fields.includes('phone'), consent: ex.fields.includes('consent'), form: f.errors.validation })
      else setErr((x) => ({ ...x, form: f.errors[code] ?? f.errors.server }))
      setSending(false)
    }
  }

  const idT = `desc${idSuffix}`, idP = `phone${idSuffix}`, idC = `consent${idSuffix}`
  const chipList = chips ?? f.chips
  const needsItem = result?.needs ? result.items?.find((i) => i.code === result.needs!.code) : null

  return (
    <motion.form ref={rootRef} id="zgloszenie" className="eform" onSubmit={submit} noValidate aria-label={f.aria} layout="size" transition={{ layout: { duration: 0.3, ease } }}>
      <label htmlFor={idT} className="eform__title">{title ?? f.title}</label>
      <div className={`ta ${err.text ? 'is-invalid' : ''}`}>
        <textarea
          ref={taRef}
          id={idT}
          rows={3}
          maxLength={800}
          value={text}
          placeholder={f.placeholder}
          aria-invalid={err.text || undefined}
          aria-describedby={`${idT}-d`}
          onChange={(e) => { setText(e.target.value); if (err.text) setErr((x) => ({ ...x, text: false })) }}
        />
      </div>
      <FieldMsg id={`${idT}-d`} error={err.text && f.descErr} hint={f.hint} />

      <div className="eform__chips" role="group" aria-label={f.chipsLabel}>
        {chipList.map((c) => (
          <Chip key={c} on={text.toLowerCase().includes(c.toLowerCase())} onClick={() => addChip(c)}>{c}</Chip>
        ))}
      </div>

      {/* estimate panel */}
      <AnimatePresence mode="popLayout" initial={false}>
        {est.s === 'idle' && text.trim().length >= 5 && (
          <motion.div key="cta" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2 }}>
            <Btn type="button" variant="light" block onClick={() => run(text)} icon={<IBolt size={18} />}>{f.check}</Btn>
          </motion.div>
        )}
        {est.s === 'loading' && (
          <motion.div key="load" className="est est--load" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <StripeLoader label={f.checking} />
          </motion.div>
        )}
        {est.s === 'done' && result && (range ? (
          <motion.div key="res" className="est" initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={spring} aria-live="polite">
            <Stripes n={5} className="est__stripes" />
            <div className="est__top">
              <span className="est__label">{f.estimate}</span>
              {result.urgent && (
                <motion.span className="badge badge--urgent" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring, delay: 0.25 }}>
                  <IAlert size={14} /> {f.urgent}
                </motion.span>
              )}
            </div>
            <p className="est__price">
              <CountUp to={range.low} format={(n) => String(n)} />–<CountUp to={range.high} format={(n) => money(n, t.code)} />
            </p>
            <p className="est__travel">{f.travelIncl(money(result.travel_fee ?? fee, t.code))}</p>
            {result.summary && <p className="est__sum">{result.summary}</p>}
            {result.urgent && <p className="est__note">{f.urgentNote}</p>}
            {result.individual && <p className="est__note">{f.individual}</p>}
            {result.needs && needsItem && qty != null && (
              <motion.div className="est__needs" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.3, ease, delay: 0.15 }}>
                <p className="est__q">{result.needs.question}</p>
                <Stepper
                  value={qty}
                  onChange={setQty}
                  min={result.needs.unit === 'godz' ? 0.5 : 1}
                  max={result.needs.unit === 'm2' ? 2000 : 500}
                  step={result.needs.unit === 'godz' ? 0.5 : result.needs.unit === 'm2' && qty >= 20 ? 5 : 1}
                  unit={unitLabel(result.needs.unit, t.code)}
                  label={result.needs.question}
                  minusLabel={f.minus}
                  plusLabel={f.plus}
                />
                <p className="est__hint">{f.needsHint}</p>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div key="fb" className="est est--soft" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring}>
            <IChat size={24} />
            <div>
              <b>{result.out_of_scope && !result.fallback ? f.outTitle : f.fallbackTitle}</b>
              <p>{result.out_of_scope && !result.fallback ? f.outText : f.fallbackText}</p>
            </div>
          </motion.div>
        ))}
        {est.s === 'error' && (
          <motion.div key="err" className="est est--soft" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring}>
            <IChat size={24} />
            <div>
              <b>{f.fallbackTitle}</b>
              <p>{f.fallbackText}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {range && <p className="eform__approx">{f.approx}</p>}

      <div className="field">
        <label className="field__label" htmlFor={idP}>{f.phone}</label>
        <div className={`input input--prefix input--lg ${err.phone ? 'is-invalid' : ''}`}>
          <span className="input__prefix" aria-hidden="true">+48</span>
          <input
            id={idP}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="600 700 800"
            value={phone}
            aria-invalid={err.phone || undefined}
            aria-describedby={`${idP}-d`}
            onChange={(e) => { setPhone(e.target.value); if (err.phone && normPhone(e.target.value)) setErr((x) => ({ ...x, phone: false })) }}
            onBlur={() => { setPhone((v) => prettyPhone(v)); if (phone.trim() && !normPhone(phone)) setErr((x) => ({ ...x, phone: true })) }}
          />
        </div>
        <FieldMsg id={`${idP}-d`} error={err.phone && f.phoneErr} hint={f.phoneHint} />
      </div>

      <Check id={idC} checked={consent} onChange={(v) => { setConsent(v); if (v) setErr((x) => ({ ...x, consent: false })) }} invalid={err.consent}>
        {f.consentA}<Link to={P.terms[t.code]} target="_blank">{f.consentTerms}</Link>{f.consentB}<Link to={P.privacy[t.code]} target="_blank">{f.consentPrivacy}</Link>{f.consentC}
      </Check>
      <FieldMsg error={err.consent && f.consentErr} />

      {/* honeypot — hidden from people, bots fill it */}
      <div className="hp" aria-hidden="true">
        <label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label>
      </div>

      <AnimatePresence>
        {err.form && (
          <motion.p className="formerr" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <IAlert size={18} /> {err.form}
          </motion.p>
        )}
      </AnimatePresence>

      <Btn type="submit" variant="dark" size="lg" block loading={sending} iconEnd={!sending ? <IArrow size={20} /> : undefined}>
        {sending ? f.sending : f.submit}
      </Btn>
      <p className="eform__free">{f.free}</p>
    </motion.form>
  )
}
