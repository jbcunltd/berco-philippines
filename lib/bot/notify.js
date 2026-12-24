// Tells the team a chat needs a person. Same Resend account as the website inquiry form.
const REASONS = {
  existing_quote: 'Asks about an existing quote',
  complaint: 'Complaint or problem with an order',
  human_needed: 'Asked for a person, a price, a discount or a date',
  visit_request: 'Sent details to book a site visit',
  architect_call: 'Wants a call from the architect',
  architect_chat: 'Wants to chat with the architect',
  other_area: 'Project outside our listed areas',
  unclear: 'The assistant could not tell what they need',
}

export async function notifyHandover({ reason, contact, lastText }) {
  const key = process.env.RESEND_API_KEY
  if (!key) return 'no_resend_key'
  const to = process.env.BOT_NOTIFY_TO || process.env.INQUIRY_TO || 'sales@bercohome.com'
  const from = process.env.INQUIRY_FROM || 'Berco Website <onboarding@resend.dev>'
  const lines = [
    REASONS[reason] || reason,
    '',
    `Name: ${contact.name || 'not given'}`,
    `Mobile: ${contact.phone || 'not given'}`,
    `Area: ${contact.area || 'not given'}`,
    `Their last message: ${lastText || '(button tap)'}`,
    '',
    'Reply in the Berco Page inbox on Meta Business Suite. The assistant has stopped on this chat.',
  ]
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject: `Messenger: ${REASONS[reason] || reason}`, text: lines.join('\n') }),
    signal: AbortSignal.timeout(8_000),
  })
  return res.ok ? null : `resend_${res.status}`
}
