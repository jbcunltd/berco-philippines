// Tells the team a chat needs a person. Same Resend account as the website inquiry form.
// Bookings get their own subject line so they stand out on a phone lock screen.
import { feeBand, flatPlace } from './copy.js'
import { details } from './simple.js'

const REASONS = {
  existing_quote: 'Asks about an existing quote',
  complaint: 'Complaint or problem with an order',
  human_needed: 'Asked for a person, a price, a discount or a date',
  visit_request: 'Site visit booking',
  plan_received: 'Plan or photo received',
  design_request: 'Design request (site visit still needed)',
  team_question: 'Question the assistant could not answer',
  architect_call: 'Consultation booking',
  call_request: 'Call request',
  other_area: 'Project outside our listed areas',
  returning_client: 'Returning client with a quotation or order',
  still_deciding: 'Client is still deciding, follow up later',
  info_complete: 'Project details complete',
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

// The three goals get an alarm. The rest is a plain email, and only where the team must act.
const GOALS = { visit_request: 'SITE VISIT', call_request: 'CALL REQUEST', architect_call: 'ARCHITECT CONSULTATION', showroom_visit: 'SHOWROOM VISIT' }
const SILENT = ['plan_received', 'still_deciding', 'info_complete']
export const isGoal = (reason) => reason.replace(/_(ready|time)$/, '') in GOALS

export function buildAlert({ reason, contact, fbName = '' }) {
  if (isGoal(reason)) {
    const label = GOALS[reason.replace(/_(ready|time)$/, '')]
    const d = details(contact)
    const what = [contact.name || fbName || 'no name yet', d.space, contact.address].filter(Boolean).join(', ')
    return { subject: `🔔 ${label}: ${what}. ${contact.phone ? `Mobile ${contact.phone}` : reason.startsWith('call_request') ? 'Please call in Messenger' : reason.startsWith('showroom') ? 'Please set the schedule in Messenger' : 'Number not given yet'}${d.call_time ? `. Good time: ${d.call_time}` : ''}`.slice(0, 180), label, area: AREA_NAMES[contact.area] || 'area not given' }
  }
  const label = REASONS[reason] || reason
  const who = contact.name || fbName || 'no name given'
  const area = AREA_NAMES[contact.area] || 'area not given'
  const subject = reason === 'visit_request' ? `${label}: ${who}, ${area}`
    : reason === 'architect_call' || reason === 'call_request' ? `${label}: ${who}`
      : reason === 'plan_received' || reason === 'design_request' ? `${label}: ${who}, ${area}`
        : `Messenger: ${label}`
  return { subject, label, area }
}

// The client's Facebook name, so the chat can be found in the Page inbox (Jumbo, 25 Dec 2026).
async function facebookName(psid) {
  // Read from the Page's own conversation list: the plain profile lookup needs a Meta
  // feature this app does not have (tried 25 Dec 2026, "Unsupported get request").
  const token = process.env.MESSENGER_PAGE_TOKEN
  const page = process.env.META_PAGE_ID
  if (!psid || !token || !page || !/^\d+$/.test(String(psid))) return ''
  try {
    const v = process.env.META_GRAPH_VERSION || 'v21.0'
    const res = await fetch(`https://graph.facebook.com/${v}/${page}/conversations?platform=messenger&user_id=${psid}&fields=participants`, {
      headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(3_000),
    })
    if (!res.ok) return ''
    const data = (await res.json()).data || []
    const me = data.flatMap((c) => c.participants?.data || []).find((p) => String(p.id) === String(psid))
    return String(me?.name || '').slice(0, 80)
  } catch { return '' }
}

export async function notifyHandover({ reason, contact, lastText, stopped = true }) {
  if (SILENT.includes(reason)) return null
  const key = process.env.RESEND_API_KEY
  if (!key) return 'no_resend_key'
  const to = (process.env.BOT_NOTIFY_TO || process.env.INQUIRY_TO || 'sales@bercohome.com')
    .split(',').map((s) => s.trim()).filter(Boolean)
  const from = process.env.INQUIRY_FROM || 'Berco Website <onboarding@resend.dev>'
  const fbName = await facebookName(contact.psid)
  const { subject, label, area } = buildAlert({ reason, contact, fbName })
  const lines = [
    label,
    '',
    `Facebook name: ${fbName || 'not available'}`,
    `Name given: ${contact.name || 'not given'}`,
    `Mobile: ${contact.phone || 'not given'}`,
    `Email: ${contact.email || 'not given'}`,
    `Project address: ${contact.address || 'not given'}`,
    `Area: ${area}`,
    ...Object.entries(details(contact)).filter(([, v]) => v).map(([k, v]) => `${{ space: 'Space', photos: 'Photos', layout: 'Layout or plan', build: 'New or renovation', design: 'Design or colour', budget: 'Budget', when: 'Needed by', choice: 'Prefers', showroom: 'Wants to visit the showroom', call_time: 'Best time to call' }[k]}: ${v}`),
    ...(reason.startsWith('visit_request') ? [feeLine(contact.area)] : []),
    `Their last message: ${lastText || '(button tap)'}`,
    '',
    'Reply in the Berco Page inbox: https://business.facebook.com/latest/inbox',
    stopped ? 'The assistant has stopped on this chat.' : 'The assistant is still answering this chat.',
  ]
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject, text: lines.join('\n'), ...(isGoal(reason) ? { headers: { 'X-Priority': '1', Importance: 'high' } } : {}) }),
    signal: AbortSignal.timeout(8_000),
  })
  return res.ok ? null : `resend_${res.status}`
}
