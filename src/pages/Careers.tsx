import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { normPhone } from '../components/EstimateForm'
import { Crumbs } from '../components/page-bits'
import Seo from '../components/Seo'
import { IAlert, IArrow, IBriefcase, ICalendar, IClose, IFile, IPin, IRoute, ITag, IUser, IWrench } from '../components/icons'
import { Btn, BtnLink, Check, CheckDraw, Chip, ChipGroup, Field, FieldMsg, Photo, SectionHead, SheetSelect, Stepper, YesNo, spring, tap } from '../components/ui'
import { CATEGORIES, SUBURBS, tr, WARSAW, type Trade } from '../data/site'
import { useT } from '../i18n'
import { api, ApiError } from '../lib/api'
import { resizeImage, readAsDataUrl } from '../lib/image'
import { P } from '../lib/paths'
import { crumbsNode } from '../lib/schema'
import { SITE_URL } from '../config'

const TRADES: Trade[] = ['elektryk', 'hydraulik', 'zlota-raczka', 'remont']
const HOURS = ['< 20', '20–30', '30–40', '40+']
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf']
const BEN_ICONS = [IBriefcase, ICalendar, IPin, ITag, IWrench, IUser]
type FileItem = { name: string; data: string; size: number }

export default function Careers() {
  const t = useT()
  const c = t.careers
  const f = c.f
  const l = t.code
  const formRef = useRef<HTMLFormElement>(null)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('')
  const [districts, setDistricts] = useState<string[]>([])
  const [trades, setTrades] = useState<string[]>([])
  const [services, setServices] = useState<string[]>([])
  const [exp, setExp] = useState(3)
  const [sep, setSep] = useState(false)
  const [qualOther, setQualOther] = useState('')
  const [employment, setEmployment] = useState<string[]>([])
  const [car, setCar] = useState<boolean | null>(null)
  const [tools, setTools] = useState<boolean | null>(null)
  const [work, setWork] = useState('')
  const [langs, setLangs] = useState<string[]>([])
  const [hours, setHours] = useState('')
  const [start, setStart] = useState('')
  const [about, setAbout] = useState('')
  const [files, setFiles] = useState<FileItem[]>([])
  const [fileErr, setFileErr] = useState(false)
  const [fileBusy, setFileBusy] = useState(false)
  const [consent, setConsent] = useState(false)
  const [hp, setHp] = useState('')
  const [err, setErr] = useState<Record<string, boolean>>({})
  const [formErr, setFormErr] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)

  const crumbs = [{ name: t.landing.crumbsHome, path: P.home[l] }, { name: c.title, path: P.careers[l] }]
  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })

  const cats = CATEGORIES.filter((x) => trades.includes(x.trade))
  const areaOpts = [
    { value: 'warszawa', label: f.allDistricts },
    ...(WARSAW?.districts ?? []).map((d) => ({ value: d.slug, label: d.name })),
    ...SUBURBS.map((s) => ({ value: s.slug, label: s.name })),
  ]

  const addFiles = async (list: FileList | null) => {
    if (!list) return
    setFileErr(false)
    setFileBusy(true)
    const next = [...files]
    try {
      for (const file of Array.from(list)) {
        if (next.length >= 4) break
        const type = file.type || (file.name.toLowerCase().endsWith('.heic') ? 'image/heic' : '')
        if (!OK_TYPES.includes(type) || file.size > 8_000_000) { setFileErr(true); continue }
        let data: string
        if (type.startsWith('image/') && type !== 'image/heic') data = await resizeImage(file, 2000, 2_400_000)
        else data = await readAsDataUrl(file)
        const size = Math.round((data.length * 3) / 4)
        if (next.reduce((a, x) => a + x.size, 0) + size > 12_000_000) { setFileErr(true); continue }
        next.push({ name: file.name, data, size })
      }
      setFiles(next)
    } catch {
      setFileErr(true)
    } finally {
      setFileBusy(false)
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const ph = normPhone(phone)
    const er = {
      name: name.trim().length < 3,
      phone: !ph,
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()),
      consent: !consent,
    }
    setErr(er)
    setFormErr('')
    if (Object.values(er).some(Boolean)) {
      const first = (['name', 'phone', 'email', 'consent'] as const).find((k) => er[k])
      document.getElementById(`ap-${first}`)?.focus()
      return
    }
    setSending(true)
    try {
      await api('apply', {
        full_name: name.trim(), phone: ph, email: email.trim(), city: city.trim(), districts, trades, services,
        experience_years: exp, qualifications: [...(sep ? ['SEP'] : []), ...(qualOther.trim() ? [qualOther.trim()] : [])],
        employment, has_car: car, has_tools: tools, work_status: work, languages: langs, hours_per_week: hours, start_date: start.trim(),
        about: about.trim(), files: files.map((x) => ({ name: x.name, data: x.data })), lang: l, consent: true, hp,
      })
      setDone(true)
      window.scrollTo({ top: (formRef.current?.offsetTop ?? 200) - 100, behavior: 'smooth' })
    } catch (e2) {
      const code = e2 instanceof ApiError ? e2.code : 'server'
      if (code === 'validation' && e2 instanceof ApiError) {
        const m: Record<string, string> = { full_name: 'name', phone: 'phone', email: 'email', consent: 'consent' }
        setErr(Object.fromEntries(e2.fields.map((x) => [m[x] ?? x, true])))
      }
      setFormErr(t.form.errors[code] ?? t.form.errors.server)
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <Seo
        title={`${c.metaTitle} | Maksikon`}
        description={c.metaDesc}
        path={P.careers[l]}
        image="home"
        jsonld={[
          crumbsNode(crumbs),
          {
            '@type': 'JobPosting',
            title: c.title,
            description: `${c.lead} ${c.benefits.map((b) => b.t).join('. ')}.`,
            datePosted: '2026-12-07',
            employmentType: ['CONTRACTOR', 'PART_TIME', 'FULL_TIME'],
            hiringOrganization: { '@id': `${SITE_URL}/#business` },
            jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Warszawa', addressCountry: 'PL' } },
            directApply: true,
            url: `${SITE_URL}${P.careers[l]}`,
          },
        ]}
      />
      <section className="hero hero--careers">
        <div className="wrap car__hero">
          <div>
            <Crumbs items={crumbs} />
            <h1 className="h1">{c.title}</h1>
            <p className="hero__lead">{c.lead}</p>
            <Btn variant="primary" size="lg" onClick={scrollToForm} iconEnd={<IArrow size={20} />}>{c.apply}</Btn>
          </div>
          <figure className="hero__photo">
            <Photo name="praca-montaz" alt={c.photoAlt} sizes="(min-width: 960px) 46vw, 92vw" priority />
          </figure>
        </div>
      </section>

      <section className="section section--paper2" aria-labelledby="ben-h">
        <div className="wrap">
          <SectionHead id="ben-h" title={c.benefitsTitle} />
          <ul className="why">
            {c.benefits.map((b, i) => {
              const Ico = BEN_ICONS[i] ?? IRoute
              return (
                <li key={b.t} className="why__item">
                  <span className="why__ico"><Ico size={24} /></span>
                  <h3 className="h3">{b.t}</h3>
                  <p>{b.d}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="chow-h">
        <div className="wrap">
          <SectionHead id="chow-h" title={c.howTitle} />
          <ol className="how">
            {c.how.map((s, i) => (
              <li key={s.t} className="how__step">
                <span className="how__n" aria-hidden="true">{i + 1}</span>
                <div><h3 className="h3">{s.t}</h3><p>{s.d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--paper2" aria-labelledby="apply-h">
        <div className="wrap wrap--narrow">
          <AnimatePresence mode="wait" initial={false}>
            {done ? (
              <motion.div key="done" className="card thanks__card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring}>
                <CheckDraw size={84} className="thanks__check" />
                <h2 className="h2">{c.done.title}</h2>
                <p className="lead">{c.done.text}</p>
                <BtnLink to={P.home[l]} variant="dark">{c.done.home}</BtnLink>
              </motion.div>
            ) : (
              <motion.form key="form" ref={formRef} className="card apply" onSubmit={submit} noValidate exit={{ opacity: 0 }} aria-labelledby="apply-h">
                <h2 className="h2" id="apply-h">{c.formTitle}</h2>
                <p className="muted">{c.formLead}</p>

                <fieldset className="apply__set">
                  <legend className="apply__legend">{c.s.you}</legend>
                  <Field id="ap-name" label={`${f.name} *`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" error={err.name && c.err.name} maxLength={120} />
                  <Field id="ap-phone" label={`${f.phone} *`} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} prefix="+48" placeholder="600 700 800" error={err.phone && c.err.phone} />
                  <Field id="ap-email" label={`${f.email} *`} type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={err.email && c.err.email} maxLength={200} />
                  <Field label={f.city} value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" maxLength={80} />
                  <SheetSelect label={f.workStatus} value={work} placeholder={t.common.choose} options={f.workOpts.map((w) => ({ value: w, label: w }))} onChange={setWork} />
                  <ChipGroup name="langs" label={f.languages} multi options={f.langOpts.map((x) => ({ value: x, label: x }))} value={langs} onChange={setLangs} />
                </fieldset>

                <fieldset className="apply__set">
                  <legend className="apply__legend">{c.s.work}</legend>
                  <ChipGroup name="trades" label={f.trades} multi options={TRADES.map((k) => ({ value: k, label: t.trades[k] }))} value={trades} onChange={(v: string[]) => { setTrades(v); setServices((s) => s.filter((x) => CATEGORIES.some((cc) => v.includes(cc.trade) && tr(cc.name, l) === x))) }} />
                  <AnimatePresence initial={false}>
                    {cats.length > 0 && (
                      <motion.div key="svc" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                        <ChipGroup name="svc" label={f.services} multi options={cats.map((x) => ({ value: tr(x.name, l), label: tr(x.name, l) }))} value={services} onChange={setServices} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="field">
                    <span className="field__label">{f.experience}</span>
                    <Stepper value={exp} onChange={setExp} min={0} max={50} label={f.experience} minusLabel={t.form.minus} plusLabel={t.form.plus} />
                  </div>
                  <div className="field">
                    <span className="field__label">{f.quals}</span>
                    <Check checked={sep} onChange={setSep}>{f.sep}</Check>
                    <Field label={f.qualOther} optional={t.common.optional} value={qualOther} onChange={(e) => setQualOther(e.target.value)} placeholder={f.qualOtherPh} maxLength={80} />
                  </div>
                  <ChipGroup name="emp" label={f.employment} multi options={[{ value: 'b2b', label: f.b2b }, { value: 'zlecenie', label: f.zlecenie }]} value={employment} onChange={setEmployment} />
                  <div className="qrow">
                    <YesNo label={f.car} value={car} onChange={setCar} yes={t.common.yes} no={t.common.no} />
                    <YesNo label={f.tools} value={tools} onChange={setTools} yes={t.common.yes} no={t.common.no} />
                  </div>
                </fieldset>

                <fieldset className="apply__set">
                  <legend className="apply__legend">{c.s.where}</legend>
                  <div className="field">
                    <span className="field__label">{f.districts}</span>
                    <div className="chips chips--scroll">
                      {areaOpts.map((o) => (
                        <Chip key={o.value} on={districts.includes(o.value)} onClick={() => setDistricts((d) => (d.includes(o.value) ? d.filter((x) => x !== o.value) : [...d, o.value]))}>{o.label}</Chip>
                      ))}
                    </div>
                  </div>
                  <ChipGroup name="hours" label={f.hours} options={HOURS.map((h) => ({ value: h, label: `${h} h` }))} value={hours} onChange={setHours} />
                  <Field label={f.start} optional={t.common.optional} value={start} onChange={(e) => setStart(e.target.value)} maxLength={40} />
                </fieldset>

                <fieldset className="apply__set">
                  <legend className="apply__legend">{c.s.more}</legend>
                  <div className="field">
                    <label className="field__label" htmlFor="ap-about">{f.about}</label>
                    <div className="ta"><textarea id="ap-about" rows={4} value={about} onChange={(e) => setAbout(e.target.value)} placeholder={f.aboutPh} maxLength={3000} /></div>
                  </div>
                  <div className="field">
                    <span className="field__label">{f.files}</span>
                    <ul className="files">
                      <AnimatePresence initial={false}>
                        {files.map((x, i) => (
                          <motion.li key={x.name + i} className="files__item" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                            <IFile size={20} />
                            <span className="files__name">{x.name}</span>
                            <span className="files__size">{(x.size / 1e6).toFixed(1)} MB</span>
                            <motion.button type="button" whileTap={tap} className="iconbtn" aria-label={`${t.req.details.remove}: ${x.name}`} onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))}><IClose size={18} /></motion.button>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                    {files.length < 4 && (
                      <motion.label whileTap={tap} className={`btn btn--light btn--sm files__add ${fileBusy ? 'is-loading' : ''}`}>
                        <input type="file" className="sr-only" multiple accept=".jpg,.jpeg,.png,.webp,.heic,.pdf,image/jpeg,image/png,image/webp,image/heic,application/pdf" onChange={(e) => { void addFiles(e.target.files); e.target.value = '' }} />
                        {fileBusy && <span className="btn__load" aria-hidden="true" />}
                        <span className="btn__txt">+ {f.addFile}</span>
                      </motion.label>
                    )}
                    <FieldMsg error={fileErr && f.filesErr} />
                  </div>
                </fieldset>

                <Check id="ap-consent" checked={consent} onChange={(v) => { setConsent(v); if (v) setErr((x) => ({ ...x, consent: false })) }} invalid={err.consent}>
                  {f.consentA}<Link to={P.candidates[l]} target="_blank">{f.consentLink}</Link>{f.consentB}
                </Check>
                <FieldMsg error={err.consent && c.err.consent} />

                <div className="hp" aria-hidden="true">
                  <label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label>
                </div>

                <AnimatePresence>
                  {formErr && (
                    <motion.p className="formerr" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                      <IAlert size={18} /> {formErr}
                    </motion.p>
                  )}
                </AnimatePresence>
                <Btn type="submit" variant="dark" size="lg" block loading={sending}>{sending ? f.sending : f.submit}</Btn>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  )
}
