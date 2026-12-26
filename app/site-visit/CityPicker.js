'use client'

import { useState } from 'react'

// Choose a city, see the amount, then the booking option.
// Amounts are Jumbo's rulings (23 to 26 Dec 2026). A city with no fixed amount gets "Message us",
// never a guessed number. To give a city its own amount, set amt and pay here.
const PAY = 'https://berco.jbcunltdcorp.com/pay/'
const MSG = 'https://m.me/bercophilippines?ref=site-visit'
const CITIES = [
  { name: 'Metro Manila', amt: '₱1,000', note: 'Taken off your order', pay: 'visit' },
  { name: 'Cebu City', amt: '₱1,000', note: 'Taken off your order', pay: 'visit' },
  { name: 'Mandaue', amt: '₱1,000', note: 'Taken off your order', pay: 'visit' },
  { name: 'Lapu-Lapu', amt: '₱1,500 to ₱2,500', note: 'We confirm the amount first' },
  { name: 'Other Cebu cities', amt: '₱1,500 to ₱2,500', note: 'We confirm the amount first' },
  { name: 'Cagayan de Oro', note: 'We confirm the amount first' },
  { name: 'Davao', note: 'We confirm the amount first' },
  { name: 'Other areas', note: 'We confirm the amount first' },
]

export default function CityPicker() {
  const [i, setI] = useState('')
  const c = i === '' ? null : CITIES[Number(i)]
  return (
    <div className="vpick">
      <div className="fld">
        <label htmlFor="vcity">Choose your city</label>
        <select id="vcity" value={i} onChange={(e) => setI(e.target.value)}>
          <option value="">Select</option>
          {CITIES.map((x, n) => <option value={n} key={x.name}>{x.name}</option>)}
        </select>
      </div>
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
