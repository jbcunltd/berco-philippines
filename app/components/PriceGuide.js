import { pricesFor } from '../collections/prices'

// Two sizes of one price guide: the full section on a collection page, and the
// compact block beside a single design. Collections without a range show nothing.
export default function PriceGuide({ slug, compact, settings }) {
  const rows = pricesFor(slug, settings)
  if (!rows) return null
  // Beside a single design there is no section title above it, so the card's own
  // name is the H2. Under "How much does it cost?" it is an H3.
  const Name = compact ? 'h2' : 'h3'
  const body = (
    <>
      <div className="pricegrid">
        {rows.map((r) => (
          <div className="pricecard" key={r.name}>
            <Name>{r.name}</Name>
            <p className="pricerange">{r.range}</p>
            {!compact && <p>{r.line}</p>}
          </div>
        ))}
      </div>
      <p className="pricenote">
        {compact ? 'Price range for similar projects. ' : ''}
        {`Installation included. Final price depends on the size, design and materials. ${settings.budget_line && `${settings.budget_line} `}Demolition and renovation are not included. Prices as of `}{settings.priced_on}. <a href="/prices">See all prices</a>
      </p>
    </>
  )
  if (compact) return <div className="priceinline">{body}</div>
  return (
    <section className="band" id="prices"><div className="shell">
      <div className="sh reveal"><h2>How much does it cost?</h2><span className="eyebrow">Price guide</span></div>
      <div className="reveal">{body}</div>
    </div></section>
  )
}
