/** Language flags as inline SVG (consistent rendering, no emoji).
 *  Russian language is shown with the historical white-red-white flag — never the Russian state flag (user requirement). */
const W = 24, H = 16
const Bands = ({ c, vertical }: { c: string[]; vertical?: boolean }) => (
  <>
    {c.map((col, i) =>
      vertical ? <rect key={i} x={(W / c.length) * i} y="0" width={W / c.length + 0.1} height={H} fill={col} /> : <rect key={i} x="0" y={(H / c.length) * i} width={W} height={H / c.length + 0.1} fill={col} />,
    )}
  </>
)
const FLAGS: Record<string, React.ReactNode> = {
  pl: <Bands c={['#fff', '#dc143c']} />,
  uk: <Bands c={['#0057b7', '#ffd700']} />,
  ua: <Bands c={['#0057b7', '#ffd700']} />,
  de: <Bands c={['#000', '#dd0000', '#ffce00']} />,
  ru: <Bands c={['#fff', '#da0000', '#fff']} />, // white-red-white
  be: <Bands c={['#fff', '#da0000', '#fff']} />,
  by: <Bands c={['#fff', '#da0000', '#fff']} />,
  fr: <Bands vertical c={['#0055a4', '#fff', '#ef4135']} />,
  it: <Bands vertical c={['#009246', '#fff', '#ce2b37']} />,
  lt: <Bands c={['#fdb913', '#006a44', '#c1272d']} />,
  es: <><rect width={W} height={H} fill="#aa151b" /><rect y="4" width={W} height="8" fill="#f1bf00" /></>,
  cz: <><rect width={W} height={H / 2} fill="#fff" /><rect y={H / 2} width={W} height={H / 2} fill="#d7141a" /><path d={`M0 0 L12 8 L0 16Z`} fill="#11457e" /></>,
  sk: <Bands c={['#fff', '#0b4ea2', '#ee1c25']} />,
  ro: <Bands vertical c={['#002b7f', '#fcd116', '#ce1126']} />,
  ge: <><rect width={W} height={H} fill="#fff" /><rect x="10" width="4" height={H} fill="#e00" /><rect y="6" width={W} height="4" fill="#e00" /></>,
  en: (
    <>
      <rect width={W} height={H} fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#fff" strokeWidth="3.2" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#c8102e" strokeWidth="1.3" />
      <path d="M12 0V16M0 8H24" stroke="#fff" strokeWidth="5" />
      <path d="M12 0V16M0 8H24" stroke="#c8102e" strokeWidth="2.6" />
    </>
  ),
}
const NAMES: Record<string, Record<string, string>> = {
  pl: { pl: 'polski', uk: 'ukraiński', ua: 'ukraiński', ru: 'rosyjski', be: 'białoruski', by: 'białoruski', en: 'angielski', de: 'niemiecki' },
  en: { pl: 'Polish', uk: 'Ukrainian', ua: 'Ukrainian', ru: 'Russian', be: 'Belarusian', by: 'Belarusian', en: 'English', de: 'German' },
  ru: { pl: 'польский', uk: 'украинский', ua: 'украинский', ru: 'русский', be: 'белорусский', by: 'белорусский', en: 'английский', de: 'немецкий' },
}
/** normalise "polski" / "PL" / "ukrainian" → code */
export function langCode(v: string) {
  const s = v.toLowerCase().trim()
  if (FLAGS[s]) return s
  if (/^pol|^польск/.test(s)) return 'pl'
  if (/^ukr|^укр/.test(s)) return 'uk'
  if (/^ros|^rus|^рус/.test(s)) return 'ru'
  if (/^bia|^bel|^бел/.test(s)) return 'be'
  if (/^ang|^eng|^англ/.test(s)) return 'en'
  if (/^niem|^ger|^нем/.test(s)) return 'de'
  return s.slice(0, 2)
}
export function Flag({ lang, ui = 'pl' }: { lang: string; ui?: string }) {
  const code = langCode(lang)
  const name = NAMES[ui]?.[code] ?? lang
  return (
    <span className="flag" title={name}>
      {FLAGS[code] ? (
        <svg viewBox={`0 0 ${W} ${H}`} width="22" height="15" role="img" aria-label={name}>
          {FLAGS[code]}
          <rect width={W} height={H} fill="none" stroke="rgba(25,28,32,.18)" strokeWidth="1" />
        </svg>
      ) : (
        <span className="flag__code" aria-label={name}>{code.toUpperCase()}</span>
      )}
    </span>
  )
}
