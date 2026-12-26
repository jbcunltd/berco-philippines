'use client'

import { useState } from 'react'

// Choose a region, then a city, see the amount, then the booking option.
// Amounts are Jumbo's rulings (23 to 26 Dec 2026). A city with no fixed amount gets "Message us",
// never a guessed number. To give a city its own amount, set amt and pay here.
const PAY = 'https://berco.jbcunltdcorp.com/pay/'
const MSG = 'https://m.me/bercophilippines?ref=site-visit'
const K = { amt: '₱1,000', note: 'Taken off your order', pay: 'visit' }
const C = { amt: '₱1,500 to ₱2,500', note: 'We confirm the amount first' }
const M = { note: 'We confirm the amount first' }
const REGIONS = {
  Luzon: [{ name: 'Metro Manila', ...K }, { name: 'Other Luzon areas', ...M }],
  Visayas: [{ name: 'Cebu City', ...K }, { name: 'Mandaue', ...K }, { name: 'Lapu-Lapu', ...C }, { name: 'Other Cebu cities', ...C }, { name: 'Other Visayas areas', ...M }],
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
        <label htmlFor="vregion">Region</label>
        <select id="vregion" value={region} onChange={(e) => { setRegion(e.target.value); setI('') }}>
          <option value="">Select</option>
          {Object.keys(REGIONS).map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>
      {region && (
        <div className="fld">
          <label htmlFor="vcity">City</label>
          <select id="vcity" value={i} onChange={(e) => setI(e.target.value)}>
            <option value="">Select</option>
            {cities.map((x, n) => <option value={n} key={x.name}>{x.name}</option>)}
          </select>
        </div>
      )}
      {c && (
        <div className="vopt" aria-live="polite">
          <div>{c.amt && <h3>{c.amt}</h3>}<p>{c.name}</p><p>{c.note}</p></div>
          {c.pay
            ? <a className="btn" href={PAY + c.pay}>Book a site visit →</a>
            : <a className="btn" href={MSG}>Message us →</a>}
        </div>
      )}
    </div>
  )
}
