import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router-dom'
import { DictCtx, useT, type Dict } from '../i18n'
import { groupHours } from '../lib/hours'
import { LANDINGS, LOCALES, LP, P, type Locale } from '../lib/paths'
import { LiveProvider, telHref, useLive } from '../lib/site-context'
import { SITE } from '../data/site'
import { CookieBanner, openCookieSettings } from './Cookies'
import { IArrow, IChevronDown, IClose, IHome, IList, IMenu, IPhone, IPlus, ISearch } from './icons'
import { BtnA, Sheet, tween, tap, ToastProvider } from './ui'
import { useHandle } from './Seo'

let hydrated = false

export default function Layout({ dict }: { dict: Dict }) {
  return (
    <DictCtx.Provider value={dict}>
      <MotionConfig reducedMotion="user">
        <LiveProvider>
          <ToastProvider>
            <Shell />
          </ToastProvider>
        </LiveProvider>
      </MotionConfig>
    </DictCtx.Provider>
  )
}

function Shell() {
  const t = useT()
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const first = !hydrated
  // focus mode on the step-2 request page: no tab bar, no promo band — only the form and its own "Dalej" bar
  const focus = Object.values(P.request).some((r) => (pathname.endsWith('/') ? pathname : pathname + '/').startsWith(r))
  useEffect(() => {
    hydrated = true
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('is-focus', focus)
  }, [focus])
  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <Header />
      {/* page transition: SSR / first paint is static (no hidden content), later route changes fade in */}
      <motion.main
        id="main"
        key={pathname}
        initial={first ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduce ? 0.01 : 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <Outlet />
      </motion.main>
      <Footer band={!focus} />
      {!focus && <BottomBar />}
      <CookieBanner />
      <ScrollRestoration />
    </>
  )
}

// ───────────────────────── report button helper ─────────────────────────
/** Scrolls to the form on this page, or opens the home page form. */
export function useReport() {
  const nav = useNavigate()
  const t = useT()
  return useCallback((prefill?: unknown) => {
    if (typeof prefill === 'string') window.dispatchEvent(new CustomEvent('mk:prefill', { detail: prefill }))
    const el = document.getElementById('zgloszenie')
    if (el) {
      el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
      setTimeout(() => {
        const ta = el.querySelector('textarea')
        ta?.focus({ preventScroll: true })
        el.classList.remove('is-pulse')
        void el.offsetWidth
        el.classList.add('is-pulse')
      }, 450)
    } else nav(`${P.home[t.code]}#zgloszenie`)
  }, [nav, t.code])
}

// ───────────────────────── header ─────────────────────────
function Header() {
  const t = useT()
  const live = useLive()
  const report = useReport()
  const [menu, setMenu] = useState(false)
  const [lang, setLang] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    setMenu(false)
    setLang(false)
  }, [pathname])
  const closeLang = useCallback(() => setLang(false), [])
  return (
    <>
      <header className={`hdr ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="hdr__in wrap">
          <Link to={P.home[t.code]} className="hdr__logo" aria-label={`Maksikon — ${t.common.home}`}>
            <img src="/brand/Primary-Kobalt.svg" alt="Maksikon" width="600" height="88" />
          </Link>
          <nav className="hdr__nav" aria-label={t.nav.main}>
            <ServicesMenu />
            <NavLink to={P.prices[t.code]} className="hdr__link">{t.nav.prices}</NavLink>
            <NavLink to={P.status[t.code]} className="hdr__link">{t.nav.statusShort}</NavLink>
            <NavLink to={P.careers[t.code]} className="hdr__link">{t.nav.careersShort}</NavLink>
          </nav>
          <div className="hdr__end">
            {live.phone && (
              <a href={telHref(live.phone)} className="hdr__phone">{live.phone}</a>
            )}
            <button className="hdr__lang" onClick={() => setLang(true)} aria-label={`${t.langLabel}: ${t.langName[t.code]}`} aria-haspopup="dialog">
              {t.code.toUpperCase()} <IChevronDown size={14} />
            </button>
            <motion.button whileTap={tap} className="btn btn--primary btn--sm hdr__cta" onClick={report} aria-label={t.nav.report}>
              <span className="btn__txt hdr__ctaL">{t.nav.report}</span>
              <span className="btn__txt hdr__ctaS" aria-hidden="true">{t.nav.reportShort}</span>
            </motion.button>
            <button className="hdr__burger" aria-expanded={menu} aria-controls="mmenu" onClick={() => setMenu((v) => !v)} aria-label={t.nav.menu}>
              {menu ? <IClose size={24} /> : <IMenu size={24} />}
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menu} onClose={() => setMenu(false)} onLang={() => { setMenu(false); setLang(true) }} />
      <LangSheet open={lang} onClose={closeLang} />
    </>
  )
}

function ServicesMenu() {
  const t = useT()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const on = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', on)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', on); document.removeEventListener('keydown', key) }
  }, [open])
  return (
    <div className="pop" ref={ref} onMouseLeave={() => setOpen(false)}>
      <button className={`hdr__link ${open ? 'is-open' : ''}`} aria-expanded={open} aria-controls="svc-pop" onClick={() => setOpen((v) => !v)} onMouseEnter={() => setOpen(true)}>
        {t.nav.services}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={tween} style={{ display: 'inline-flex' }}><IChevronDown size={14} /></motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div id="svc-pop" className="pop__panel" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={tween}>
            {LANDINGS.map((k) => (
              <Link key={k} to={LP[k][t.code]} className="pop__item">
                <b>{t.trades[k]}</b>
                <small>{t.tradeShort[k]}</small>
              </Link>
            ))}
            <Link to={P.areas[t.code]} className="pop__foot">{t.nav.areas} <IArrow size={16} /></Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MobileMenu({ open, onClose, onLang }: { open: boolean; onClose: () => void; onLang: () => void }) {
  const t = useT()
  const live = useLive()
  const report = useReport()
  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', open)
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  const links = [
    ...LANDINGS.map((k) => ({ to: LP[k][t.code], label: t.trades[k] })),
    { to: P.prices[t.code], label: t.nav.prices },
    { to: P.status[t.code], label: t.nav.status },
    { to: P.areas[t.code], label: t.nav.areas },
    { to: P.careers[t.code], label: t.nav.careers },
  ]
  return (
    <AnimatePresence>
      {open && (
        <motion.div id="mmenu" className="mmenu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <motion.nav className="mmenu__panel" aria-label={t.nav.main} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -6, opacity: 0 }} transition={tween}>
            <ul>
              {links.map(({ to, label }) => (
                <li key={to}>
                  <NavLink to={to} className="mmenu__link" onClick={onClose}>
                    {label}
                    <IArrow size={18} />
                  </NavLink>
                </li>
              ))}
              <li>
                <button className="mmenu__link" onClick={onLang}>
                  {t.langLabel}
                  <span className="mmenu__val">{t.langName[t.code]}</span>
                </button>
              </li>
            </ul>
            <div className="mmenu__foot">
              <motion.button whileTap={tap} className="btn btn--primary btn--lg btn--block" onClick={() => { onClose(); setTimeout(report, 220) }}>
                <span className="btn__txt">{t.nav.report}</span>
                <span className="btn__end" aria-hidden="true"><IArrow size={16} /></span>
              </motion.button>
              {live.phone && <BtnA href={telHref(live.phone)} variant="light" size="lg" block icon={<IPhone size={20} />}>{live.phone}</BtnA>}
            </div>
          </motion.nav>
          <div className="mmenu__shade" onClick={onClose} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function LangSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT()
  const { alt } = useHandle()
  return (
    <Sheet open={open} onClose={onClose} title={t.langLabel}>
      <div className="opts">
        {LOCALES.map((l: Locale) => {
          const to = alt[l] ?? P.home[l]
          return (
            <motion.div key={l} whileTap={tap}>
              <Link to={to} className={`opt ${l === t.code ? 'is-on' : ''}`} hrefLang={l} lang={l} onClick={onClose} aria-current={l === t.code ? 'true' : undefined}>
                <span><b className="opt__code">{l.toUpperCase()}</b> {t.langName[l]}</span>
                {l === t.code && <span className="opt__check">✓</span>}
              </Link>
            </motion.div>
          )
        })}
      </div>
    </Sheet>
  )
}

// ───────────────────────── bottom tab bar (mobile) ─────────────────────────
function BottomBar() {
  const t = useT()
  const live = useLive()
  const report = useReport()
  const { pathname } = useLocation()
  const tabs = [
    { to: P.home[t.code], label: t.nav.home, Ico: IHome, match: (p: string) => p === P.home[t.code] },
    { to: P.prices[t.code], label: t.nav.prices, Ico: IList, match: (p: string) => p.startsWith(P.prices[t.code]) },
    { to: P.status[t.code], label: t.nav.statusShort, Ico: ISearch, match: (p: string) => p.startsWith(P.status[t.code]) },
  ]
  const path = pathname.endsWith('/') ? pathname : pathname + '/'
  return (
    <nav className="tabbar" aria-label={t.nav.tabbar}>
      {tabs.map(({ to, label, Ico, match }) => {
        const on = match(path)
        return (
          <Link key={to} to={to} className={`tab ${on ? 'is-on' : ''}`} aria-current={on ? 'page' : undefined}>
            <motion.span className="tab__ico" whileTap={tap}><Ico size={22} /></motion.span>
            <span className="tab__lbl">{label}</span>
            {on && <span className="tab__dot" aria-hidden="true" />}
          </Link>
        )
      })}
      {live.phone ? (
        <motion.a whileTap={tap} href={telHref(live.phone)} className="tab tab--cta">
          <span className="tab__ico"><IPhone size={22} /></span>
          <span className="tab__lbl">{t.nav.call}</span>
        </motion.a>
      ) : (
        <motion.button whileTap={tap} className="tab tab--cta" onClick={report}>
          <span className="tab__ico"><IPlus size={22} /></span>
          <span className="tab__lbl">{t.nav.reportShort}</span>
        </motion.button>
      )}
    </nav>
  )
}

// ───────────────────────── footer ─────────────────────────
function Footer({ band = true }: { band?: boolean }) {
  const t = useT()
  const live = useLive()
  const report = useReport()
  const c = SITE.company
  const l = t.code
  return (
    <footer className="ftr">
      {band && (
        <div className="wrap">
          <div className="ftr__cta">
            <p className="ftr__claim">{t.cta.title}</p>
            <motion.button whileTap={tap} className="btn btn--primary btn--lg" onClick={report}>
              <span className="btn__txt">{t.cta.button}</span>
              <span className="btn__end" aria-hidden="true"><IArrow size={16} /></span>
            </motion.button>
          </div>
        </div>
      )}
      <div className="wrap ftr__grid">
        <div className="ftr__brand">
          <p>{t.brandLine}</p>
          <ul className="ftr__langs" aria-label={t.langLabel}>
            {LOCALES.map((x) => (
              <li key={x}><Link to={P.home[x]} hrefLang={x} lang={x} aria-current={x === l ? 'true' : undefined}>{t.langName[x]}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="ftr__h">{t.footer.contact}</h2>
          <ul className="ftr__list">
            {live.phone ? <li><a href={telHref(live.phone)}>{live.phone}</a></li> : <li><button className="ftr__btn" onClick={report}>{t.footer.viaForm}</button></li>}
            {live.email && <li><a href={`mailto:${live.email}`}>{live.email}</a></li>}
          </ul>
          {live.office_hours && (
            <>
              <h3 className="ftr__h ftr__h--sub">{t.footer.hours}</h3>
              <ul className="ftr__hours">
                {groupHours(live.office_hours).map((g) => (
                  <li key={g.from}>
                    <span>{g.from === g.to ? t.days[g.from] : `${t.days[g.from]}–${t.days[g.to]}`}</span>
                    <span>{g.h ? `${g.h[0]}–${g.h[1]}` : t.closed}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div>
          <h2 className="ftr__h">{t.footer.links}</h2>
          <ul className="ftr__list">
            {LANDINGS.map((k) => <li key={k}><Link to={LP[k][l]}>{t.trades[k]}</Link></li>)}
            <li><Link to={P.prices[l]}>{t.nav.prices}</Link></li>
            <li><Link to={P.areas[l]}>{t.nav.areas}</Link></li>
            <li><Link to={P.status[l]}>{t.nav.status}</Link></li>
            <li><Link to={P.careers[l]}>{t.nav.careers}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="ftr__h">{t.footer.info}</h2>
          <ul className="ftr__list">
            <li><Link to={P.terms[l]}>{l === 'pl' ? 'Regulamin' : l === 'en' ? 'Terms of service' : 'Правила'}</Link></li>
            <li><Link to={P.privacy[l]}>{l === 'pl' ? 'Polityka prywatności' : l === 'en' ? 'Privacy policy' : 'Политика конфиденциальности'}</Link></li>
            <li><Link to={P.cookies[l]}>{t.cookies.policy}</Link></li>
            <li><Link to={P.candidates[l]}>{l === 'pl' ? 'Klauzula dla kandydatów' : l === 'en' ? 'Candidate notice' : 'Информация для кандидатов'}</Link></li>
            <li><button className="ftr__btn" onClick={openCookieSettings}>{t.footer.cookieSettings}</button></li>
          </ul>
        </div>
      </div>
      <div className="wrap ftr__legal">
        <p>
          <b>{c.name}</b>, {c.street}, {c.postal} {c.city} · {t.footer.nip} {c.nip} · {t.footer.regon} {c.regon}
        </p>
        <p suppressHydrationWarning>© {new Date().getFullYear()} Maksikon. {t.footer.rights}</p>
      </div>
      <div className="wrap ftr__mark" aria-hidden="true">
        <img src="/brand/Wordmark-Grafit.svg" alt="" width="473" height="82" loading="lazy" />
      </div>
    </footer>
  )
}
