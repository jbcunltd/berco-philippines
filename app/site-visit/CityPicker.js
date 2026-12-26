'use client'

import { useState } from 'react'
import PLACES from './visit-places.json'

// Choose a province, then a city, see the amount, then the booking option.
// visit-places.json = province, then [city, fee]. Fee 0 = no fixed amount yet: "Message us",
// never a guessed number. Amounts: Jumbo approved Claude's proposed Berco amounts on 26 Dec 2026,
// based on the Skybass site visit fees. Each city carries its own name to the payment page: never grouped.
// The SAME file sits in jbcunltdcorp/lib/, which sets what is actually charged. Change both together.
const PAY = 'https://berco.jbcunltdcorp.com/pay/visit?city='
const MSG = 'https://m.me/bercophilippines?ref=site-visit'
const slug = (p, c) => `${p}-${c}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const peso = (n) => '₱' + n.toLocaleString('en-PH')

export default function CityPicker() {
  const [p, setP] = useState('')
  const [i, setI] = useState('')
  const prov = p === '' ? null : p === 'other' ? { p: 'Other provinces', c: [] } : PLACES[Number(p)]
  const c = prov && i !== '' ? prov.c[Number(i)] : null
  const other = p === 'other'
  return (
    <div className="vpick">
      <div className="fld">
        <label htmlFor="vprov">Which province?</label>
        <select id="vprov" value={p} onChange={(e) => { setP(e.target.value); setI('') }}>
          <option value="">Please select</option>
          {PLACES.map((x, n) => <option value={n} key={x.p}>{x.p}</option>)}
          <option value="other">Other provinces</option>
        </select>
      </div>
      {prov && !other && (
        <div className="fld">
          <label htmlFor="vcity">Which city?</label>
          <select id="vcity" value={i} onChange={(e) => setI(e.target.value)}>
            <option value="">Please select</option>
            {prov.c.map((x, n) => <option value={n} key={x[0]}>{x[0]}</option>)}
          </select>
        </div>
      )}
      {(c || other) && (
        <div className="vopt" aria-live="polite">
          {c && c[1] > 0
            ? <><div><h3>{peso(c[1])}</h3><p>{c[0]}, {prov.p}</p>{c[1] === 1000 && <p>We deduct this from your total when you order.</p>}</div>
              <a className="btn" href={PAY + slug(prov.p, c[0])}>Book a site visit →</a></>
            : <><div><p>{c ? `${c[0]}, ${prov.p}` : 'Other provinces'}</p><p>We will confirm the amount with you first.</p></div>
              <a className="btn" href={MSG}>Message us →</a></>}
        </div>
      )}
    </div>
  )
}
