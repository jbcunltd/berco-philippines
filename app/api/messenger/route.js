// Berco Messenger assistant webhook. OFF unless BOT_ENABLED=on and every credential
// is set; while off, both GET and POST answer 404 and nothing is read or sent.
//
// Flow per message: check Meta's signature on the raw body -> answer 200 at once ->
// after the response (waitUntil), claim the message id (Meta retries), lock the
// contact, read typed text with Claude, decide with flow.js, send, log, and email
// the team on a handover. A Page reply from any app but ours hands the chat to a person.
import { waitUntil } from '@vercel/functions'
import { validSignature, parseEvents, send } from '../../../lib/bot/messenger.js'
import { decide } from '../../../lib/bot/flow.js'
import { readMessage } from '../../../lib/bot/claude.js'
import { claimEvent, finishEvent, withContact, logMessage, aiCallsToday } from '../../../lib/bot/store.js'
import { notifyHandover } from '../../../lib/bot/notify.js'
import { botState, inTestScope } from '../../../lib/bot/config.js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const AI_CAP_PER_DAY = 30
const notFound = () => new Response('Not found', { status: 404 })

export async function GET(req) {
  if (botState() !== 'on') return notFound()
  const q = new URL(req.url).searchParams
  if (q.get('hub.mode') === 'subscribe' && q.get('hub.verify_token') === process.env.MESSENGER_VERIFY_TOKEN) {
    return new Response(q.get('hub.challenge') || '', { status: 200 })
  }
  return new Response('Forbidden', { status: 403 })
}

export async function POST(req) {
  if (botState() !== 'on') return notFound()
  const raw = await req.text()
  if (!validSignature(raw, req.headers.get('x-hub-signature-256'), process.env.META_APP_SECRET)) {
    return new Response('Forbidden', { status: 403 })
  }
  let body
  try { body = JSON.parse(raw) } catch { return new Response('Bad request', { status: 400 }) }
  const events = parseEvents(body, { appId: process.env.META_APP_ID, pageId: process.env.META_PAGE_ID })
    .filter((e) => e.mid && e.psid && e.kind !== 'skip' && inTestScope(e.psid))
  waitUntil(Promise.allSettled(events.map(handle)))
  return new Response('EVENT_RECEIVED', { status: 200 })
}

async function handle(e) {
  if (!(await claimEvent(e))) return
  let error = null
  try {
    if (e.kind === 'human_echo') {
      await withContact(e.psid, (c) => (c.status === 'human' ? {} : {
        status: 'human', step: 'handed_over', handover_reason: 'person_replied', handed_over_at: new Date(),
      }))
    } else if (e.kind === 'attachment') {
      let snap = null
      await withContact(e.psid, async (c, tx) => {
        await logMessage(tx, e.psid, 'in', e.mid, '[attachment]')
        if ((c.sent || []).includes('ALERT:plan_received')) return {}
        snap = c
        return { sent: [...(c.sent || []), 'ALERT:plan_received'] }
      })
      if (snap) error = await notifyHandover({ reason: 'plan_received', contact: snap, lastText: '(sent a photo or file)', stopped: snap.status === 'human' })
    } else {
      error = await converse(e)
    }
  } catch (err) {
    error = String(err?.message || err).slice(0, 200)
  }
  await finishEvent(e.mid, error)
}

async function converse(e) {
  let handover = null
  let snapshot = null
  let alerts = []
  let current = null
  await withContact(e.psid, async (c, tx) => {
    await logMessage(tx, e.psid, 'in', e.mid, e.kind === 'text' ? e.text : `[tap] ${e.payload}`)
    if (c.status === 'human') return {}
    let input = { kind: 'payload', payload: e.payload }
    if (e.kind === 'text') {
      const n = await aiCallsToday(tx, e.psid)
      const ai = n > AI_CAP_PER_DAY
        ? { intent: 'human_needed', area: 'none', city: '', name: '', phone: '', email: '', address: '', answer: '' }
        : await readMessage({ text: e.text, lastBotLine: c.last_bot, area: c.area })
      input = { kind: 'text', text: e.text, ai }
    }
    const out = decide(c, input)
    for (const m of out.send) {
      await send(e.psid, m)
      await logMessage(tx, e.psid, 'out', m.id, m.text, input.ai?.intent || null)
    }
    if (out.send.length) out.patch.last_bot = out.send[out.send.length - 1].text
    alerts = out.alerts
    if (out.handover) {
      out.patch.handover_reason = out.handover
      out.patch.handed_over_at = new Date()
      handover = out.handover
      snapshot = { ...c, ...out.patch }
    }
    current = { ...c, ...out.patch }
    return out.patch
  })
  const errs = []
  for (const kind of alerts) errs.push(await notifyHandover({ reason: kind, contact: current, lastText: e.text, stopped: false }))
  if (handover) errs.push(await notifyHandover({ reason: handover, contact: snapshot, lastText: e.text }))
  return errs.filter(Boolean).join('; ') || null
}
