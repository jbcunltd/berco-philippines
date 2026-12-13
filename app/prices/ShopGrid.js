'use client'
import { useEffect, useState } from 'react'

// The product grid: category buttons, sorting and product cards, the same shape
// as any store listing. Every card is in the first HTML, so it works without JS.
const peso = (p) => Number((p.match(/[\d,.]+/) || ['0'])[0].replace(/,/g, '')) * (/million/.test(p) ? 1e6 : 1)

// Every card stays in the HTML; the ones past `shown` are hidden until Show more.
const STEP = 24

export default function ShopGrid({ items, cats }) {
  const [cat, setCat] = useState('all')
  const [sort, setSort] = useState('featured')
  const [shown, setShown] = useState(STEP)

  useEffect(() => {
    // "View designs" in the price list links to a category button by its id
    function fromHash() {
      const c = window.location.hash.slice(1)
      if (cats.some((x) => x.id === c)) { setCat(c); setShown(STEP) }
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [cats])

  function pick(id) {
    setCat(id)
    setShown(STEP)
    window.history.replaceState(null, '', id === 'all' ? window.location.pathname : `#${id}`)
  }

  let list = cat === 'all' ? items : items.filter((i) => i.cat === cat)
  if (sort !== 'featured') list = [...list].sort((a, b) => (sort === 'low' ? 1 : -1) * (peso(a.price) - peso(b.price)))

  return (
    <>
      <div className="shopcats" role="group" aria-label="Categories">
        {[{ id: 'all', name: 'All' }, ...cats].map((c) => (
          <button type="button" id={c.id} key={c.id} aria-pressed={cat === c.id} onClick={() => pick(c.id)}>{c.name}</button>
        ))}
      </div>
      <div className="shopbar">
        <p aria-live="polite">{list.length} products</p>
        <label>Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </select>
        </label>
      </div>
      <div className="shopgrid">
        {list.map((it, i) => <ProductCard it={it} key={it.id} eager={i < 4} hidden={i >= shown} />)}
      </div>
      {list.length > shown && <button type="button" className="shopmore" onClick={() => setShown(shown + STEP)}>Show more products</button>}
    </>
  )
}

export function ProductCard({ it, eager, hidden }) {
  return (
    <a className="pcard" href={`/prices/${it.slug}`} hidden={hidden}>
      <picture>
        <source type="image/webp" srcSet={`/img/prices/t-${it.id}.webp`} />
        <img src={`/img/prices/t-${it.id}.jpg`} alt={it.name} width="800" height="800" loading={eager ? 'eager' : 'lazy'} decoding="async" />
      </picture>
      <span className="pcard-cat">{it.catName}</span>
      <h3>{it.name}</h3>
      <p className="pcard-price">{it.price}</p>
    </a>
  )
}
