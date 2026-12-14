'use client'

import { useEffect, useRef, useState } from 'react'

const PLANS = ['Kitchen', 'Wardrobe', 'Bathroom vanity', 'Living / TV wall', 'Dining',
  'Whole home', 'Interior systems', 'Not sure yet']
const BUDGETS = ['Below ₱300,000', '₱300,000 to ₱600,000', '₱600,000 to ₱1 million',
  '₱1 million to ₱3 million', 'Above ₱3 million']
const WHENS = ['Within 3 months', '3–6 months', '6–12 months', 'Just exploring']

const EMPTY = { name: '', email: '', phone: '', location: '', plan: '', budget: '', when: '', message: '', company: '' }

// If the route cannot send, we hand the visitor a mail composer already filled in with
// everything they typed. A lead that took two minutes to write should never be lost to
// an outage or a missing key.
function composeFallback(v) {
  const body = [
    `Name: ${v.name}`, `Email: ${v.email}`, `Mobile: ${v.phone}`,
    v.location && `Location: ${v.location}`,
    `Planning: ${v.plan}`, `Budget: ${v.budget}`, `Timeline: ${v.when}`,
    '', v.message || '',
  ].filter((l) => l !== undefined && l !== false).join('\n')
  return `mailto:sales@bercohome.com?subject=${encodeURIComponent(`Inquiry: ${v.plan || 'Cabinetry'}, ${v.name}`)}&body=${encodeURIComponent(body)}`
}

export default function InquiryForm() {
  const [v, setV] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle') // idle | sending | sent | failed
  const [failMsg, setFailMsg] = useState('')
  const doneRef = useRef(null)
  const alertRef = useRef(null)
  // One question per screen (test started 2026-12-09, ledger §137): three taps, then
  // name and mobile LAST, once the visitor has already invested in the answer.
  const [step, setStep] = useState(0)
  const stepRef = useRef(null)
  const moved = useRef(false)
  useEffect(() => {
    if (!moved.current) { moved.current = true; return }
    stepRef.current && stepRef.current.focus()
  }, [step])

  const pick = (k, val) => {
    setV((p) => ({ ...p, [k]: val }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
    setStep((n) => n + 1)
  }

  const set = (k) => (e) => {
    setV((p) => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
  }

  async function submit(e) {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    setErrors({})
    setFailMsg('')

    let res
    try {
      res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(v),
      })
    } catch {
      setState('failed')
      setFailMsg('We could not reach the server.')
      requestAnimationFrame(() => alertRef.current && alertRef.current.focus())
      return
    }

    let data = {}
    try { data = await res.json() } catch { /* keep the status-based path below */ }

    if (res.ok && data.ok) {
      setState('sent')
      // Meta Lead event - fired only on a confirmed send, never on submit-click,
      // so the pixel counts real inquiries rather than attempts. Optional-chained
      // because an ad blocker (or the pixel simply not loading) must never break
      // the form: capturing the lead matters more than measuring it.
      window.fbq?.('track', 'Lead')
      requestAnimationFrame(() => doneRef.current && doneRef.current.focus())
      return
    }

    if (res.status === 422 && data.errors) {
      setErrors(data.errors)
      setState('idle')
      if (data.errors.plan) { setStep(0); return }
      if (data.errors.budget) { setStep(1); return }
      if (data.errors.when) { setStep(2); return }
      requestAnimationFrame(() => {
        const first = document.querySelector('.fld [aria-invalid="true"]')
        if (first) first.focus()
      })
      return
    }

    setState('failed')
    setFailMsg(data.error || 'Something went wrong. Please try again.')
    requestAnimationFrame(() => alertRef.current && alertRef.current.focus())
  }

  if (state === 'sent') {
    return (
      <div className="formdone" ref={doneRef} tabIndex={-1} role="status">
        <span className="eyebrow">Received</span>
        <h2>Thank you, {v.name.split(' ')[0] || 'and welcome'}</h2>
        <p>We received your inquiry. Someone will reply within one working day, usually
          sooner. If it is urgent, call <a href="tel:+639178000730">0917 800 0730</a>.</p>
        <p className="formnext">You can also view our <a href="/catalogues/2026-catalogue">2026 catalogue</a> or read <a href="/how-we-work">how to order</a>.</p>
      </div>
    )
  }

  const field = (k) => ({
    id: k,
    name: k,
    value: v[k],
    onChange: set(k),
    'aria-invalid': errors[k] ? 'true' : undefined,
    'aria-describedby': errors[k] ? `${k}-err` : undefined,
  })

  const Err = ({ k }) => errors[k]
    ? <span className="fld-err" id={`${k}-err`}>{errors[k]}</span>
    : null

  return (
    <form className="iform" onSubmit={submit} noValidate>
      {state === 'failed' && (
        <div className="formfail" role="alert" tabIndex={-1} ref={alertRef}>
          <p><strong>{failMsg}</strong> Your details are saved on this page. You can send them by email instead.</p>
          <a className="btn" href={composeFallback(v)}>Send this as an email →</a>
          <p className="formfail-alt">Or message us on <a href="https://m.me/bercophilippines" rel="noopener">Facebook</a>,
            or call <a href="tel:+639178000730">0917 800 0730</a>.</p>
        </div>
      )}

      <div className="qs-head">
        <span className="qs-count">Step {step + 1} of 4</span>
        <span className="qs-bar" aria-hidden="true"><span style={{ width: `${((step + 1) / 4) * 100}%` }} /></span>
      </div>

      {step === 0 && (
        <fieldset className="qs-step">
          <legend ref={stepRef} tabIndex={-1}>What do you need?</legend>
          <div className="qs-opts">
            {PLANS.map((p) => (
              <button type="button" key={p} className={`qs-opt${v.plan === p ? ' on' : ''}`}
                aria-pressed={v.plan === p} onClick={() => pick('plan', p)}>{p}</button>
            ))}
          </div>
          <Err k="plan" />
        </fieldset>
      )}

      {step === 1 && (
        <fieldset className="qs-step">
          <legend ref={stepRef} tabIndex={-1}>What is your budget?</legend>
          <p className="qs-help">Not sure yet? <a href="/prices#price-list" target="_blank" rel="noopener">See our price list</a> first. Prices are for cabinets and installation.</p>
          <div className="qs-opts">
            {BUDGETS.map((b) => (
              <button type="button" key={b} className={`qs-opt${v.budget === b ? ' on' : ''}`}
                aria-pressed={v.budget === b} onClick={() => pick('budget', b)}>{b}</button>
            ))}
          </div>
          <Err k="budget" />
        </fieldset>
      )}

      {step === 2 && (
        <fieldset className="qs-step">
          <legend ref={stepRef} tabIndex={-1}>When do you need it?</legend>
          <div className="qs-opts">
            {WHENS.map((w) => (
              <button type="button" key={w} className={`qs-opt${v.when === w ? ' on' : ''}`}
                aria-pressed={v.when === w} onClick={() => pick('when', w)}>{w}</button>
            ))}
          </div>
          <Err k="when" />
        </fieldset>
      )}

      {step === 3 && (<>
      <p className="qs-q" ref={stepRef} tabIndex={-1}>Your contact details</p>
      <div className="fldrow">
        <p className="fld">
          <label htmlFor="name">Your name <span aria-hidden="true">*</span></label>
          <input type="text" autoComplete="name" required {...field('name')} />
          <Err k="name" />
        </p>
        <p className="fld">
          <label htmlFor="phone">Mobile <span aria-hidden="true">*</span></label>
          <input type="tel" inputMode="tel" autoComplete="tel" placeholder="0917 000 0000" required {...field('phone')} />
          <Err k="phone" />
        </p>
      </div>

      <details className="fldmore">
        <summary>Add email or message <span className="opt">Optional</span></summary>
        <div className="fldmore-in">
          <div className="fldrow">
            <p className="fld">
              <label htmlFor="email">Email</label>
              <input type="email" autoComplete="email" {...field('email')} />
              <Err k="email" />
            </p>
            <p className="fld">
              <label htmlFor="location">Project location</label>
              <input type="text" autoComplete="address-level2" placeholder="Cebu City" {...field('location')} />
            </p>
          </div>
          <p className="fld">
            <label htmlFor="message">Message</label>
            <textarea rows={4} placeholder="Room size, design you like, or any questions" {...field('message')} />
          </p>
        </div>
      </details>

      </>)}

      {/* Honeypot — hidden from people, irresistible to bots. */}
      <p className="hp" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input type="text" id="company" name="company" tabIndex={-1} autoComplete="off"
          value={v.company} onChange={set('company')} />
      </p>

      {step > 0 && (
        <button type="button" className="qs-back" onClick={() => setStep((n) => n - 1)}>← Back</button>
      )}

      {step === 3 && <div className="formacts">
        <button className="btn" type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending…' : 'Send inquiry →'}
        </button>
        <p className="formnote">We reply within one working day. We only use your details to answer your inquiry. We do not sell or share them.</p>
      </div>}
    </form>
  )
}
