// Runs a made-up chat through the assistant and returns what it would say. Nothing is
// sent to Messenger and nothing is stored. For checking the reply writer before a real
// client sees it. Needs the verify token; answers 404 otherwise.
import { timingSafeEqual } from 'node:crypto'
import { respond } from '../../../../lib/bot/respond.js'
import { botState } from '../../../../lib/bot/config.js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 120

const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

export async function POST(req) {
  const token = req.headers.get('x-trial-token') || ''
  const want = process.env.MESSENGER_VERIFY_TOKEN || ''
  if (botState() !== 'on' || !want || !same(token, want)) return new Response('Not found', { status: 404 })
  let body
  try { body = await req.json() } catch { return new Response('Bad request', { status: 400 }) }
  const turns = Array.isArray(body.turns) ? body.turns.slice(0, 12) : []
  let c = { status: 'bot', sent: [], ...(body.start || {}) }
  const history = []
  const log = []
  for (const t of turns) {
    const event = t.payload ? { kind: 'payload', payload: String(t.payload) } : { kind: 'text', text: String(t.text || '').slice(0, 2000) }
    if (c.status === 'human') { log.push({ in: t.text || t.payload, sent: [], note: 'chat is with a person' }); continue }
    const { out, send, ai, wrote } = await respond(c, event, history, { writer: body.writer !== false && !!process.env.BOT_NEVER_SAY })
    history.push({ who: 'client', text: event.kind === 'text' ? event.text : `[tap] ${event.payload}` })
    for (const m of send) history.push({ who: 'assistant', text: m.text })
    if (send.length) out.patch.last_bot = send[send.length - 1].text
    c = { ...c, ...out.patch }
    log.push({
      in: t.text || t.payload, intent: ai?.intent || null, scripted: out.send.map((m) => m.text),
      sent: send.map((m) => m.text), written: !!wrote?.text, rejected: wrote && !wrote.text ? { why: wrote.why, text: wrote.rejected || null } : null,
      alerts: out.alerts, handover: out.handover,
    })
  }
  return Response.json({ log, contact: { step: c.step, status: c.status, area: c.area, name: c.name, phone: c.phone, email: c.email, address: c.address } })
}
