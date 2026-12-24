// Tells the team a chat needs a person. Same Resend account as the website inquiry form.
// Bookings get their own subject line so they stand out on a phone lock screen.
import { feeBand, flatPlace } from './copy.js'

const REASONS = {
  existing_quote: 'Asks about an existing quote',
  complaint: 'Complaint or problem with an order',
  human_needed: 'Asked for a person, a price, a discount or a date',
  visit_request: 'Site visit booking',
  plan_received: 'Plan or photo received',
  design_request: 'Design request (site visit still needed)',
  architect_call: 'Consultation booking',
  other_area: 'Project outside our listed areas',
  unclear: 'The assistant could not tell what they need',
}

const AREA_NAMES = {
  metro_manila: 'Metro Manila', near_metro_manila: 'Near Metro Manila', cebu_core: 'Cebu City / Mandaue',
  cebu_other: 'Other Cebu city', cebu_island: 'Cebu island town', davao: 'Davao', cdo: 'Cagayan de Oro', other: 'Other',
}

function feeLine(area) {
  if (!area) return 'Visit fee: area not given'
  const b = feeBand(area)
  if (b === 'flat') return `Visit fee: P1,000 (${flatPlace(area)}), taken off the order`
  if (b === 'range') return 'Visit fee: P1,500 to P2,500, confirm the exact fee with the client before booking'
  return 'Visit fee: to confirm with the client before booking'
}

export function buildAlert({ reason, contact }) {
  const label = REASONS[reason] || reason
  const who = contact.name || 'no name given'
  const area = AREA_NAMES[contact.area] || 'area not given'
  const subject = reason === 'visit_request' ? `${label}: ${who}, ${area}`
    : reason === 'architect_call' ? `${label}: ${who}`
      : reason === 'plan_received' || reason === 'design_request' ? `${label}: ${who}, ${area}`
        : `Messenger: ${label}`
  return { subject, label, area }
}

export async function notifyHandover({ reason, contact, lastText, stopped = true }) {
  const key = process.env.RESEND_API_KEY
  if (!key) return 'no_resend_key'
  const to = (process.env.BOT_NOTIFY_TO || process.env.INQUIRY_TO || 'sales@bercohome.com')
    .split(',').map((s) => s.trim()).filter(Boolean)
  const from = process.env.INQUIRY_FROM || 'Berco Website <onboarding@resend.dev>'
  const { subject, label, area } = buildAlert({ reason, contact })
  const lines = [
    label,
    '',
    `Name: ${contact.name || 'not given'}`,
    `Mobile: ${contact.phone || 'not given'}`,
    `Email: ${contact.email || 'not given'}`,
    `Project address: ${contact.address || 'not given'}`,
    `Area: ${area}`,
    ...(reason === 'visit_request' ? [feeLine(contact.area)] : []),
    `Their last message: ${lastText || '(button tap)'}`,
    '',
    'Reply in the Berco Page inbox: https://business.facebook.com/latest/inbox',
    stopped ? 'The assistant has stopped on this chat.' : 'The assistant is still answering this chat.',
  ]
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject, text: lines.join('\n') }),
    signal: AbortSignal.timeout(8_000),
  })
  return res.ok ? null : `resend_${res.status}`
}
