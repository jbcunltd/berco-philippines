'use client'

import { useState } from 'react'

// Choose a region, then a city, see the amount, then the booking option.
// Amounts are Jumbo's rulings (23 to 26 Dec 2026). A city with no fixed amount gets "Message us",
// never a guessed number. Each city carries its own name to the payment page: never grouped. To give a city its own amount, set amt and pay here.
const PAY = 'https://berco.jbcunltdcorp.com/pay/'
const MSG = 'https://m.me/bercophilippines?ref=site-visit'
const K = { amt: '₱1,000', note: 'We deduct this from your total when you order.', pay: 'visit' }
const C = { amt: '₱1,500 to ₱2,500', note: 'We will confirm the amount with you first.' }
const M = { note: 'We will confirm the amount with you first.' }
const REGIONS = {
  Luzon: [{ name: 'Metro Manila', ...K, city: 'metro-manila' }, { name: 'Other Luzon areas', ...M }],
  Visayas: [{ name: 'Cebu City', ...K, city: 'cebu-city' }, { name: 'Mandaue', ...K, city: 'mandaue' }, { name: 'Lapu-Lapu', ...C }, { name: 'Other Cebu cities', ...C }, { name: 'Other Visayas areas', ...M }],
  Mindanao: [{ name: 'Cagayan de Oro', ...M }, { name: 'Davao', ...M }, { name: 'Other Mindanao areas', ...M }],
}

export default function CityPicker() {
  const [region, setRegion] = useState('')
  const [i, setI] = useState('')
  const cities = REGIONS[region] || []
  const c = i === '' ? null : cities[Number(i)]
  return (
    <div className="vpick">
      <div className="fld">
        <label htmlFor="vregion">Where is your home?</label>
        <select id="vregion" value={region} onChange={(e) => { setRegion(e.target.value); setI('') }}>
          <option value="">Please select</option>
          {Object.keys(REGIONS).map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>
      {region && (
        <div className="fld">
          <label htmlFor="vcity">Which city?</label>
          <select id="vcity" value={i} onChange={(e) => setI(e.target.value)}>
            <option value="">Please select</option>
            {cities.map((x, n) => <option value={n} key={x.name}>{x.name}</option>)}
          </select>
        </div>
      )}
      {c && (
        <div className="vopt" aria-live="polite">
          <div>{c.amt && <h3>{c.amt}</h3>}<p>{c.name}</p><p>{c.note}</p></div>
          {c.pay
            ? <a className="btn" href={PAY + c.pay + (c.city ? '?city=' + c.city : '')}>Book a site visit →</a>
            : <a className="btn" href={MSG}>Message us →</a>}
        </div>
      )}
    </div>
  )
}
