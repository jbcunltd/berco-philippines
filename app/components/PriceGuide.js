import { PRICES, PRICED_ON } from '../collections/prices'

// Two sizes of one price guide: the full section on a collection page, and the
// compact block beside a single design. Collections without a range show nothing.
export default function PriceGuide({ slug, compact }) {
  const rows = PRICES[slug]
  if (!rows) return null
  const body = (
    <>
      <div className="pricegrid">
        {rows.map((r) => (
          <div className="pricecard" key={r.name}>
            <h3>{r.name}</h3>
            <p className="pricerange">{r.range}</p>
            {!compact && <p>{r.line}</p>}
          </div>
        ))}
      </div>
      <p className="pricenote">
        {compact ? 'What projects like this usually cost, not the price of this exact design. ' : ''}
        Installation included. Priced {PRICED_ON}. This is a guide, not a quotation: your measurements, layout, finishes and hardware set the final figure. Renovation and demolition are not part of our work.
      </p>
    </>
  )
  if (compact) return <div className="priceinline">{body}</div>
  return (
    <section className="band" id="prices"><div className="shell">
      <div className="sh reveal"><h2>What it costs.</h2><span className="eyebrow">Price guide</span></div>
      <div className="reveal">{body}</div>
    </div></section>
  )
}
