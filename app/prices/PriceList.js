import { priceGroups } from './groups'
import { pricesFor } from '../collections/prices'
import { peso } from './range'

// The range most quotes fall in, where the website already publishes one.
// Every other category shows its lowest and highest price.
const MOST = { 'list-kitchens': 'kitchens', 'list-closets': 'wardrobes', 'list-tv': 'living' }

export default function PriceList({ settings }) {
  return priceGroups(settings.low_end).map((g) => (
    <details className="faqitem plist" id={g.id} key={g.id}>
      <summary>
        <h3>{g.name}</h3>
        <span>{MOST[g.id] ? `Most cost ${pricesFor(MOST[g.id], settings)[0].range}` : `${peso(g.min)} to ${peso(g.max)}`}</span>
      </summary>
      <ul>
        {g.rows.map((r) => (
          <li key={r.name}><span>{r.name}{r.note && <small>{r.note}</small>}{r.href && <a href={r.href}>{r.link}</a>}</span><strong>{peso(r.min)} to {peso(r.max)}</strong></li>
        ))}
      </ul>
      <a className="plist-cta" href={`https://m.me/bercophilippines?ref=web_prices_${g.id}`} target="_blank" rel="noopener">Get a quote</a>
    </details>
  ))
}
