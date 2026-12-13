import { PRICE_LIST } from './list'
import { PRICES } from '../collections/prices'
import { peso, low } from './range'

// The range most quotes fall in, where the website already publishes one.
// Everything else shows its lowest and highest price.
const MOST = {
  'list-kitchens': PRICES.kitchens[0], 'list-closets': PRICES.wardrobes[0],
  'list-tv': PRICES.living[0],
}

export const PRICE_COUNT = PRICE_LIST.reduce((n, g) => n + g.items.length, 0)

export default function PriceList() {
  return PRICE_LIST.map((g) => (
    <details className="faqitem plist" id={g.id} key={g.id}>
      <summary>
        <h3>{g.name}</h3>
        <span>{MOST[g.id] ? `Most cost ${MOST[g.id].range}` : `${peso(low(g.items[0][0]))} to ${peso(g.items[g.items.length - 1][0])}`}</span>
      </summary>
      <ul>
        {g.items.map(([price, name, inc, design], k) => (
          <li key={k}><span>{name}{inc && <small>{inc}</small>}{design && <a href={`/prices/${design}`}>View design</a>}</span><strong>{peso(low(price))} to {peso(price)}</strong></li>
        ))}
      </ul>
      <a className="plist-cta" href={`https://m.me/bercophilippines?ref=web_prices_${g.id}`} target="_blank" rel="noopener">Get a quote</a>
    </details>
  ))
}
