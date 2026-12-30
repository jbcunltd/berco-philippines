// Runs a made-up chat through the assistant and returns what it would say. Nothing is
// sent to Messenger and nothing is stored. For checking the reply writer before a real
// client sees it. Needs the verify token; answers 404 otherwise.
import { timingSafeEqual } from 'node:crypto'
import { read, decide, seen } from '../../../../lib/bot/simple.js'
import { away } from '../../../../lib/bot/away.js'
import { isAway } from '../../../../lib/bot/holiday.js'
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
  const history = Array.isArray(body.history) ? body.history.slice(0, 40) : []
  let takeover = !!body.takeover
  let back = history.length > 0 && !takeover
  if (takeover) c.sent = seen(c.sent, history)
  const log = []
  for (const t of turns) {
    if (c.status === 'human') { log.push({ in: t.text, sent: [], note: 'chat is with a person' }); continue }
    const text = String(t.text || '').slice(0, 2000)
    const ai = t.photo ? null : await read(text, history, { back: back || takeover })
    const out = away(decide(c, ai, { back, takeover, away: isAway() }), history.findLast((h) => h.who === 'assistant')?.text)
    back = takeover = false
    history.push({ who: 'client', text: t.photo ? '[attachment]' : text })
    for (const m of out.send) history.push({ who: 'assistant', text: m.text })
    c = { ...c, ...out.patch }
    log.push({ in: t.photo ? '[photo]' : text, kind: ai?.kind, topic: ai?.topic, sent: out.send.map((m) => m.text), alerts: out.alerts, handover: out.handover })
  }
  return Response.json({ log, contact: { step: c.step, status: c.status, area: c.area, name: c.name, phone: c.phone, place: c.address, sent: c.sent } })
}
