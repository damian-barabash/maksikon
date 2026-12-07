import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }
const base = (size = 22, p: P) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
  ...p,
})
const make = (d: React.ReactNode) => ({ size, ...p }: P) => <svg {...base(size, p)}>{d}</svg>

export const IHome = make(<><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" /></>)
export const IList = make(<><path d="M8 6h12M8 12h12M8 18h12" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></>)
export const ISearch = make(<><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>)
export const IPlus = make(<path d="M12 5v14M5 12h14" />)
export const IMinus = make(<path d="M5 12h14" />)
export const ICheck = make(<path d="m5 12.5 4.5 4.5L19 7.5" />)
export const IClose = make(<path d="M6 6l12 12M18 6 6 18" />)
export const IMenu = make(<path d="M4 7h16M4 12h16M4 17h10" />)
export const IArrow = make(<path d="M5 12h14m-6-6 6 6-6 6" />)
export const IBack = make(<path d="M19 12H5m6 6-6-6 6-6" />)
export const IChevron = make(<path d="m9 6 6 6-6 6" />)
export const IChevronDown = make(<path d="m6 9 6 6 6-6" />)
export const IPhone = make(<path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z" />)
export const IMail = make(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>)
export const IGlobe = make(<><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5S14.5 17.9 12 20.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z" /></>)
export const IClock = make(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>)
export const IPin = make(<><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>)
export const ICamera = make(<><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.3" /></>)
export const IFile = make(<><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5" /></>)
export const IStar = ({ size = 16, filled = true, ...p }: P & { filled?: boolean }) => (
  <svg {...base(size, p)} fill={filled ? 'currentColor' : 'none'} strokeWidth={1.4}>
    <path d="m12 3.8 2.5 5.2 5.6.7-4.1 3.9 1 5.6L12 16.5l-5 2.7 1-5.6-4.1-3.9 5.6-.7z" />
  </svg>
)
export const IShield = make(<><path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z" /><path d="m9 12 2.2 2.2L15.5 10" /></>)
export const IBolt = make(<path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12z" />)
export const IDrop = make(<path d="M12 3.5s6 6.4 6 10.8a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5z" />)
export const IWrench = make(<path d="M14.7 6.3a4 4 0 0 1 5 5l-2.2-.6-1.6 1.6.6 2.2a4 4 0 0 1-5-5L4.6 16.4a1.8 1.8 0 1 0 2.6 2.6l6.9-6.9" />)
export const IRoller = make(<><rect x="4" y="4" width="13" height="5" rx="1.2" /><path d="M17 6.5h2.5V12H11v3" /><rect x="9.5" y="15" width="3" height="5.5" rx="1" /></>)
export const ITag = make(<><path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z" /><circle cx="8" cy="8" r="1.4" /></>)
export const IRoute = make(<><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" /></>)
export const IUser = make(<><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" /></>)
export const IChat = make(<path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 3.5V17H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />)
export const ICalendar = make(<><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8.5 3v4M15.5 3v4" /></>)
export const IAlert = make(<><path d="M12 4 21 19.5H3z" /><path d="M12 10v4.2M12 17.2v.1" /></>)
export const IInfo = make(<><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.8v.1" /></>)
export const ISparkle = make(<path d="M12 4v4M12 16v4M4 12h4M16 12h4M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2" />)
export const IBriefcase = make(<><rect x="3.5" y="7" width="17" height="12.5" rx="2" /><path d="M9 7V5h6v2M3.5 12.5h17" /></>)

export const TRADE_ICON: Record<string, (p: P) => React.ReactElement> = { elektryk: IBolt, hydraulik: IDrop, 'zlota-raczka': IWrench, remont: IRoller, malowanie: IRoller }

/** brand motif: Kobalt diagonal stripes ////// */
export const Stripes = ({ n = 4, className = '' }: { n?: number; className?: string }) => (
  <svg className={`stripes ${className}`} viewBox={`0 0 ${41 * (n - 1) + 86} 64`} aria-hidden="true" focusable="false">
    {Array.from({ length: n }, (_, i) => (
      <path key={i} d="M0 64L64 0H86L22 64Z" transform={`translate(${41 * i} 0)`} />
    ))}
  </svg>
)

/** The M monogram (inline; currentColor) */
export const Monogram = ({ className = '' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 128 96" aria-hidden="true" focusable="false" fill="currentColor">
    <path d="M0 25L25 0L64 39L103 0H128V96H99V42L64 77L25 38V96H0Z" />
    <path d="M0 0H17L0 17Z" />
  </svg>
)
