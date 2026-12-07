import { AnimatePresence, motion, useReducedMotion, type HTMLMotionProps } from 'motion/react'
import {
  createContext, forwardRef, useCallback, useContext, useEffect, useId, useRef, useState,
  type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes,
} from 'react'
import { createPortal } from 'react-dom'
import { Link, type LinkProps } from 'react-router-dom'
import images from '../data/images.json'
import { ICheck, IChevronDown, IClose, IInfo, IAlert, IMinus, IPlus, Stripes } from './icons'

// ───────────────────────── motion presets ─────────────────────────
export const spring = { type: 'spring' as const, stiffness: 520, damping: 38, mass: 0.9 }
export const springSoft = { type: 'spring' as const, stiffness: 320, damping: 34 }
export const ease = [0.22, 1, 0.36, 1] as const
export const tap = { scale: 0.97 }

// ───────────────────────── buttons ─────────────────────────
type Variant = 'dark' | 'primary' | 'light' | 'ghost' | 'outline-light'
type BtnOwn = { variant?: Variant; size?: 'md' | 'lg' | 'sm'; block?: boolean; loading?: boolean; icon?: ReactNode; iconEnd?: ReactNode }
const cls = (o: BtnOwn, extra?: string) =>
  ['btn', `btn--${o.variant ?? 'dark'}`, o.size && o.size !== 'md' ? `btn--${o.size}` : '', o.block ? 'btn--block' : '', o.loading ? 'is-loading' : '', extra ?? ''].filter(Boolean).join(' ')

export const Btn = forwardRef<HTMLButtonElement, BtnOwn & HTMLMotionProps<'button'>>(function Btn({ variant, size, block, loading, icon, iconEnd, className, children, disabled, ...rest }, ref) {
  return (
    <motion.button ref={ref} whileTap={disabled || loading ? undefined : tap} transition={spring} className={cls({ variant, size, block, loading }, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading && <span className="btn__load" aria-hidden="true" />}
      {icon && <span className="btn__ico">{icon}</span>}
      <span className="btn__txt">{children as ReactNode}</span>
      {iconEnd && <span className="btn__ico">{iconEnd}</span>}
    </motion.button>
  )
})

// motion's drag typings clash with anchor drag events → loosen the type
const MLink = motion.create(Link) as unknown as import('react').ComponentType<Record<string, unknown>>
export function BtnLink({ variant, size, block, icon, iconEnd, className, children, ...rest }: BtnOwn & LinkProps) {
  return (
    <MLink whileTap={tap} transition={spring} className={cls({ variant, size, block }, className)} {...rest}>
      {icon && <span className="btn__ico">{icon}</span>}
      <span className="btn__txt">{children}</span>
      {iconEnd && <span className="btn__ico">{iconEnd}</span>}
    </MLink>
  )
}
export function BtnA({ variant, size, block, icon, iconEnd, className, children, ...rest }: BtnOwn & HTMLMotionProps<'a'>) {
  return (
    <motion.a whileTap={tap} transition={spring} className={cls({ variant, size, block }, className)} {...rest}>
      {icon && <span className="btn__ico">{icon}</span>}
      <span className="btn__txt">{children as ReactNode}</span>
      {iconEnd && <span className="btn__ico">{iconEnd}</span>}
    </motion.a>
  )
}

// ───────────────────────── loader (brand stripes) ─────────────────────────
export const StripeLoader = ({ label, className = '' }: { label?: string; className?: string }) => (
  <div className={`sload ${className}`} role="status" aria-live="polite">
    <div className="sload__bar" aria-hidden="true" />
    {label && <span className="sload__txt">{label}</span>}
  </div>
)

/** success check that draws itself */
export function CheckDraw({ size = 64, className = '' }: { size?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <svg className={`checkdraw ${className}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <motion.circle cx="32" cy="32" r="29" fill="none" strokeWidth="3" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease }} />
      <motion.path d="m19 33 9 9 17-19" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.4, ease }} />
    </svg>
  )
}

// ───────────────────────── toasts ─────────────────────────
type Toast = { id: number; text: string; kind: 'ok' | 'err' | 'info' }
const ToastCtx = createContext<(text: string, kind?: Toast['kind']) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([])
  const push = useCallback((text: string, kind: Toast['kind'] = 'ok') => {
    const id = Date.now() + Math.random()
    setList((l) => [...l.slice(-2), { id, text, kind }])
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), kind === 'err' ? 5200 : 3200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite" role="status">
        <AnimatePresence initial={false}>
          {list.map((t) => (
            <motion.div key={t.id} layout className={`toast toast--${t.kind}`} initial={{ opacity: 0, y: -24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16, scale: 0.96 }} transition={spring}>
              <span className="toast__ico">{t.kind === 'ok' ? <ICheck size={18} /> : t.kind === 'err' ? <IAlert size={18} /> : <IInfo size={18} />}</span>
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}

// ───────────────────────── sheet (bottom sheet on mobile, dialog on desktop) ─────────────────────────
function useIsNarrow() {
  const [n, setN] = useState(true)
  useEffect(() => {
    const m = window.matchMedia('(max-width: 719px)')
    const on = () => setN(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return n
}

export function Sheet({ open, onClose, title, children, footer, className = '' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; className?: string }) {
  const narrow = useIsNarrow()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const html = document.documentElement
    html.classList.add('is-locked')
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>('[data-autofocus], button, a, input, select, textarea')?.focus({ preventScroll: true }), 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select, textarea, [tabindex="0"]')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      html.classList.remove('is-locked')
      window.removeEventListener('keydown', onKey)
      prev?.focus?.({ preventScroll: true })
    }
  }, [open, onClose])
  if (!mounted) return null
  const panelAnim = narrow
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
    : { initial: { opacity: 0, scale: 0.94, y: 12 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 8 } }
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={`sheet-root ${narrow ? 'sheet-root--bottom' : 'sheet-root--center'}`}>
          <motion.div className="sheet-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={id}
            className={`sheet ${className}`}
            {...(reduce ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : panelAnim)}
            transition={narrow ? { type: 'spring', stiffness: 420, damping: 40 } : spring}
            drag={narrow && !reduce ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) onClose() }}
          >
            {narrow && <div className="sheet__grab" aria-hidden="true" />}
            <div className="sheet__head">
              <h2 id={id} className="sheet__title">{title}</h2>
              <motion.button whileTap={tap} className="iconbtn" onClick={onClose} aria-label="×">
                <IClose />
              </motion.button>
            </div>
            <div className="sheet__body">{children}</div>
            {footer && <div className="sheet__foot">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/** A select that opens a sheet with big tappable rows (instead of a native dropdown). */
export function SheetSelect<T extends string>({ label, value, placeholder, options, onChange, groups, invalid }: {
  label: string
  value: T | ''
  placeholder: string
  options: { value: T; label: string; group?: string }[]
  groups?: string[]
  onChange: (v: T) => void
  invalid?: boolean
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const cur = options.find((o) => o.value === value)
  const close = useCallback(() => setOpen(false), [])
  const list = groups ? groups.map((g) => ({ g, items: options.filter((o) => o.group === g) })) : [{ g: '', items: options }]
  return (
    <div className="field">
      <span className="field__label" id={id}>{label}</span>
      <motion.button type="button" whileTap={tap} className={`selectbtn ${cur ? '' : 'is-empty'} ${invalid ? 'is-invalid' : ''}`} aria-labelledby={id} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span>{cur ? cur.label : placeholder}</span>
        <IChevronDown size={20} />
      </motion.button>
      <Sheet open={open} onClose={close} title={label}>
        {list.map(({ g, items }) => (
          <div key={g || 'all'} className="opts">
            {g && <p className="opts__group">{g}</p>}
            {items.map((o) => (
              <motion.button
                key={o.value}
                type="button"
                whileTap={tap}
                className={`opt ${o.value === value ? 'is-on' : ''}`}
                aria-pressed={o.value === value}
                onClick={() => { onChange(o.value); setTimeout(close, 140) }}
              >
                <span>{o.label}</span>
                <AnimatePresence>{o.value === value && <motion.span className="opt__check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring}><ICheck size={18} /></motion.span>}</AnimatePresence>
              </motion.button>
            ))}
          </div>
        ))}
      </Sheet>
    </div>
  )
}

// ───────────────────────── chips ─────────────────────────
export function Chip({ on, onClick, children, className = '', disabled }: { on?: boolean; onClick?: () => void; children: ReactNode; className?: string; disabled?: boolean }) {
  return (
    <motion.button type="button" whileTap={disabled ? undefined : { scale: 0.94 }} transition={spring} className={`chip ${on ? 'is-on' : ''} ${className}`} aria-pressed={on ?? undefined} onClick={onClick} disabled={disabled}>
      <AnimatePresence initial={false}>
        {on && (
          <motion.span className="chip__check" initial={{ width: 0, opacity: 0 }} animate={{ width: 18, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.18 }}>
            <ICheck size={16} />
          </motion.span>
        )}
      </AnimatePresence>
      {children}
    </motion.button>
  )
}

/** single-choice chips with a shared-layout highlight */
export function ChipGroup<T extends string>({ label, options, value, onChange, multi, name }: {
  label?: string
  name: string
  options: { value: T; label: string }[]
  value: T | T[] | ''
  onChange: (v: any) => void
  multi?: boolean
}) {
  const isOn = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v)
  return (
    <div className="field" role="group" aria-label={label}>
      {label && <span className="field__label">{label}</span>}
      <div className="chips">
        {options.map((o) => (
          <Chip
            key={o.value}
            on={isOn(o.value)}
            onClick={() => {
              if (multi) {
                const arr = (Array.isArray(value) ? value : []) as T[]
                onChange(arr.includes(o.value) ? arr.filter((x) => x !== o.value) : [...arr, o.value])
              } else onChange(isOn(o.value) ? '' : o.value)
            }}
            className={`chip--${name}`}
          >
            {o.label}
          </Chip>
        ))}
      </div>
    </div>
  )
}

/** Yes / No segmented control with a sliding pill */
export function YesNo({ label, value, onChange, yes, no }: { label: string; value: boolean | null; onChange: (v: boolean) => void; yes: string; no: string }) {
  const id = useId()
  return (
    <div className="field">
      <span className="field__label" id={id}>{label}</span>
      <div className="seg" role="radiogroup" aria-labelledby={id}>
        {[true, false].map((v) => (
          <motion.button key={String(v)} type="button" role="radio" aria-checked={value === v} whileTap={tap} className={`seg__btn ${value === v ? 'is-on' : ''}`} onClick={() => onChange(v)}>
            {value === v && <motion.span layoutId={`seg-${id}`} className="seg__pill" transition={spring} />}
            <span>{v ? yes : no}</span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

// ───────────────────────── stepper ─────────────────────────
export function Stepper({ value, onChange, min = 0, max = 999, step = 1, unit, label, minusLabel, plusLabel }: { value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number; unit?: string; label: string; minusLabel: string; plusLabel: string }) {
  const id = useId()
  const set = (n: number) => onChange(Math.max(min, Math.min(max, Math.round(n * 10) / 10)))
  return (
    <div className="stepper" role="group" aria-labelledby={id}>
      <span id={id} className="sr-only">{label}</span>
      <motion.button type="button" whileTap={{ scale: 0.9 }} className="stepper__btn" onClick={() => set(value - step)} disabled={value <= min} aria-label={minusLabel}>
        <IMinus size={26} />
      </motion.button>
      <label className="stepper__val">
        <motion.input key={value} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={spring} type="number" inputMode="decimal" min={min} max={max} step={step} value={value} aria-label={label} onChange={(e) => set(Number(e.target.value) || min)} />
        {unit && <span className="stepper__unit">{unit}</span>}
      </label>
      <motion.button type="button" whileTap={{ scale: 0.9 }} className="stepper__btn" onClick={() => set(value + step)} disabled={value >= max} aria-label={plusLabel}>
        <IPlus size={26} />
      </motion.button>
    </div>
  )
}

// ───────────────────────── checkbox ─────────────────────────
export function Check({ checked, onChange, children, invalid, id }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; invalid?: boolean; id?: string }) {
  return (
    <label className={`check ${invalid ? 'is-invalid' : ''}`} htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <motion.span className="check__box" animate={{ scale: checked ? [1, 0.88, 1] : 1 }} transition={{ duration: 0.22 }} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20">
          <motion.path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: checked ? 1 : 0 }} transition={{ duration: 0.2 }} />
        </svg>
      </motion.span>
      <span className="check__txt">{children}</span>
    </label>
  )
}

// ───────────────────────── text field ─────────────────────────
export const Field = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode; error?: string | false; prefix?: string; optional?: string }>(function Field({ label, hint, error, prefix, optional, id, className = '', ...rest }, ref) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <div className={`field ${className}`}>
      <label className="field__label" htmlFor={fid}>
        {label}
        {optional && <span className="field__opt"> · {optional}</span>}
      </label>
      <div className={`input ${error ? 'is-invalid' : ''} ${prefix ? 'input--prefix' : ''}`}>
        {prefix && <span className="input__prefix">{prefix}</span>}
        <input ref={ref} id={fid} aria-invalid={!!error || undefined} aria-describedby={error || hint ? `${fid}-d` : undefined} {...rest} />
      </div>
      <FieldMsg id={`${fid}-d`} error={error} hint={hint} />
    </div>
  )
})

export function FieldMsg({ id, error, hint }: { id?: string; error?: string | false; hint?: ReactNode }) {
  return (
    <div className="field__msg" id={id}>
      <AnimatePresence mode="wait" initial={false}>
        {error ? (
          <motion.p key="e" className="field__err" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <IAlert size={16} /> {error}
          </motion.p>
        ) : hint ? (
          <motion.p key="h" className="field__hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

// ───────────────────────── accordion ─────────────────────────
export function Accordion({ items, id }: { items: { q: string; a: ReactNode }[]; id: string }) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="acc">
      {items.map((it, i) => {
        const on = open === i
        return (
          <div key={i} className={`acc__item ${on ? 'is-open' : ''}`}>
            <h3 className="acc__h">
              <motion.button type="button" whileTap={{ scale: 0.99 }} className="acc__btn" aria-expanded={on} aria-controls={`${id}-${i}`} id={`${id}-b${i}`} onClick={() => setOpen(on ? null : i)}>
                <span>{it.q}</span>
                <motion.span className="acc__ico" animate={{ rotate: on ? 45 : 0 }} transition={spring} aria-hidden="true">
                  <IPlus size={22} />
                </motion.span>
              </motion.button>
            </h3>
            {/* answer stays in the DOM (SEO, find-in-page); height animates */}
            <motion.div
              id={`${id}-${i}`}
              role="region"
              aria-labelledby={`${id}-b${i}`}
              className="acc__panel"
              initial={false}
              animate={{ height: on ? 'auto' : 0, opacity: on ? 1 : 0 }}
              transition={{ duration: 0.28, ease }}
            >
              <div className="acc__a">{it.a}</div>
            </motion.div>
          </div>
        )
      })}
    </div>
  )
}

// ───────────────────────── responsive photo ─────────────────────────
type ImgKey = keyof typeof images
export function Photo({ name, alt, sizes, className = '', priority, ...rest }: { name: ImgKey | string; alt: string; sizes: string; className?: string; priority?: boolean } & Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'>) {
  const m = (images as Record<string, { w: number; h: number; sizes: number[] }>)[name]
  if (!m) return null
  const largest = m.sizes[m.sizes.length - 1]
  return (
    <img
      className={className}
      src={`/img/${name}-${m.sizes.includes(800) ? 800 : largest}.webp`}
      srcSet={m.sizes.map((w) => `/img/${name}-${w}.webp ${w}w`).join(', ')}
      sizes={sizes}
      width={largest}
      height={Math.round((m.h * largest) / m.w)}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      {...(priority ? { fetchpriority: 'high' } : {})}
      {...rest}
    />
  )
}

/** Section heading with the brand stripe marker */
export function SectionHead({ title, lead, id, action, as: H = 'h2' }: { title: string; lead?: ReactNode; id?: string; action?: ReactNode; as?: 'h1' | 'h2' }) {
  return (
    <div className="shead">
      <div className="shead__main">
        <Stripes n={3} className="shead__mark" />
        <H className="h2" id={id}>{title}</H>
        {lead && <p className="shead__lead">{lead}</p>}
      </div>
      {action && <div className="shead__act">{action}</div>}
    </div>
  )
}

/** count-up number (respects reduced motion) */
export function CountUp({ to, format }: { to: number; format: (n: number) => string }) {
  const reduce = useReducedMotion()
  const [v, setV] = useState(reduce ? to : Math.round(to * 0.6))
  const from = useRef(v)
  useEffect(() => {
    if (reduce) { setV(to); return }
    const start = performance.now(), a = from.current, dur = 520
    let raf = 0
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / dur)
      const e = 1 - Math.pow(1 - p, 3)
      setV(Math.round(a + (to - a) * e))
      if (p < 1) raf = requestAnimationFrame(step)
      else from.current = to
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to, reduce])
  return <>{format(v)}</>
}

export type BtnHTML = ButtonHTMLAttributes<HTMLButtonElement>
