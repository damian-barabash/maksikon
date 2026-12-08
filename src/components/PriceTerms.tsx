import { useT } from '../i18n'
import { money, type Terms } from '../lib/format'
import { useLive } from '../lib/site-context'

/** The small print that goes with every price: included time, overtime, max dojazd, materials trip.
 *  Pass explicit terms (estimate / ticket) or leave empty for the site-wide values from public_site(). */
export function termsText(t: ReturnType<typeof useT>, x: Terms) {
  return t.priceTerms({
    inc: x.included_min,
    step: x.step_min,
    stepPrice: money(Math.round((x.hourly_rate * x.step_min) / 60), t.code),
    travel: money(x.travel_max, t.code),
    trip: money(x.trip_fee, t.code),
  })
}

export default function PriceTerms({ terms, className = '' }: { terms?: Partial<Terms>; className?: string }) {
  const t = useT()
  const live = useLive()
  const x: Terms = { ...live.terms, ...Object.fromEntries(Object.entries(terms ?? {}).filter(([, v]) => v != null)) }
  return <p className={`pterms ${className}`}>{termsText(t, x)}</p>
}
