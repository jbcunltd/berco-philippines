// Berco Messenger assistant webhook. OFF unless BOT_ENABLED=on and every credential
// is set; while off, both GET and POST answer 404 and nothing is read or sent.
//
// Flow per message: check Meta's signature on the raw body -> answer 200 at once ->
// after the response (waitUntil), claim the message id (Meta retries), lock the
// contact, read typed text with Claude, decide with flow.js, send, log, and email
// the team on a handover. A Page reply from any app but ours hands the chat to a person.
import { waitUntil } from '@vercel/functions'
import { validSignature, parseEvents, send, pause, typing, typingTime, whoAnswered, isNoise, chatRows, QUIET } from '../../../lib/bot/messenger.js'
import { read, decide } from '../../../lib/bot/simple.js'
import { claimEvent, finishEvent, withContact, logMessage, aiCallsToday, recentMessages, hasNewer, ourTexts, glance } from '../../../lib/bot/store.js'
import { notifyHandover } from '../../../lib/bot/notify.js'
import { botState, inTestScope, isTester } from '../../../lib/bot/config.js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const AI_CAP_PER_DAY = 60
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
      // Automatic replies are not a person. If the chat cannot be read, assume a person.
      // Read inside the lock: our own reply may still be on its way to being saved.
      await withContact(e.psid, async (c, tx) => {
        let who = 'human'
        try { who = whoAnswered(await chatRows(e.psid), await ourTexts(tx, e.psid), process.env.META_PAGE_ID) } catch { /* stay quiet */ }
        return who !== 'human' || c.status === 'human' ? {} : BY_PERSON()
      })
    } else {
      error = await converse(e)
    }
  } catch (err) {
    error = String(err?.message || err).slice(0, 200)
  }
  await finishEvent(e.mid, error)
}

const DAY = 86_400_000
const HOUR = 3_600_000
const BY_PERSON = () => ({ status: 'human', step: 'handed_over', handover_reason: 'person_replied', handed_over_at: new Date() })
const FRESH = { status: 'bot', step: null, area: null, path: null, pending: null, name: null, phone: null, email: null, address: null, sent: [], last_bot: null, handover_reason: null, handed_over_at: null }

// Dots at once, but only where we will answer: never in a chat a person is handling.
async function showTyping(psid) {
  try {
    const { status, ours } = await glance(psid)
    if (status !== 'human' && whoAnswered(await chatRows(psid), ours, process.env.META_PAGE_ID) === 'clear') await typing(psid)
  } catch { /* the reply matters, the dots do not */ }
}

async function converse(e) {
  const photo = e.kind === 'attachment'
  const text = photo ? '[attachment]' : e.text || ''
  // People often send two short messages in a row. Wait a moment and answer them together.
  if (!photo) await Promise.all([showTyping(e.psid), new Promise((r) => setTimeout(r, 2_500))])
  const newer = !photo && (await hasNewer(e.mid, e.psid))
  let alerts = []
  let handover = null
  let current = null
  let note = null
  await withContact(e.psid, async (c, tx) => {
    const history = await recentMessages(tx, e.psid)
    await logMessage(tx, e.psid, 'in', e.mid, text)
    // Test accounts only: "restart" clears the chat so it can be tried again.
    if (isTester(e.psid) && text.trim().toLowerCase() === 'restart') {
      const done = 'Restarted. Please send your first message.'
      await send(e.psid, { text: done })
      await logMessage(tx, e.psid, 'out', 'RESTART', done)
      return { ...FRESH }
    }
    if (newer) return {}
    const ours = await ourTexts(tx, e.psid)
    let rows = []
    try { rows = await chatRows(e.psid) } catch (err) { note = String(err?.message || err).slice(0, 100) }
    const page = process.env.META_PAGE_ID
    const who = whoAnswered(rows, ours, page)
    if (who === 'human') return c.status === 'human' ? {} : BY_PERSON()
    if (who === 'answered') return {}
    if (c.status === 'human') {
      // Handed over: stay quiet for a week, so the team can take it.
      if (!c.handed_over_at || Date.now() - new Date(c.handed_over_at).getTime() < QUIET) return {}
      c = { ...c, status: 'bot' }
    }
    // The real Facebook chat, oldest first, so someone who wrote months ago is continued.
    // After a test restart, only what came after it.
    const real = rows.filter((m) => !isNoise(m, page))
    let chat = real.length
      ? real.map((m) => ({ who: String(m.from?.id) === String(page) ? 'assistant' : 'client', text: m.message || '[attachment]', at: m.created_time })).reverse()
      : history
    chat = chat.slice(chat.findLastIndex((h) => h.text.startsWith('Restarted.')) + 1)
    if (chat.at(-1)?.who === 'client' && chat.at(-1).text === text) chat = chat.slice(0, -1)
    const last = chat.findLastIndex((h) => h.who === 'assistant')
    const prev = chat.at(-1)
    // Returning: they wrote before, over an hour ago if we never spoke, over a day ago if we did.
    // A greeting or two quick first messages do not make someone a returning client.
    const before = chat.findLast((h) => h.who === 'client')
    const gap = (h) => (h?.at ? Date.now() - Date.parse(h.at) : 0)
    const back = c.step ? gap(prev) > DAY : gap(before) > HOUR
    const waiting = back ? [] : chat.slice(last + 1).map((h) => h.text).filter((t) => t !== '[attachment]')
    let ai = null
    if (!photo) {
      if ((await aiCallsToday(tx, e.psid)) > AI_CAP_PER_DAY) return {}
      ai = await read([...waiting, text].join('\n'), back ? chat : chat.slice(0, last + 1), { back })
    }
    const out = decide(c, ai, { back })
    if (c.status !== 'human' && !out.patch.status) out.patch.status = 'bot'
    for (const [i, m] of out.send.entries()) {
      if (i) await pause(e.psid, typingTime(m.text))
      await send(e.psid, m)
      await logMessage(tx, e.psid, 'out', m.id, m.text, ai?.kind || null)
    }
    if (!out.send.length && !photo) await typing(e.psid, false)
    if (out.send.length) out.patch.last_bot = out.send.at(-1).text
    if (out.handover) Object.assign(out.patch, { handover_reason: out.handover, handed_over_at: new Date() })
    alerts = out.alerts
    handover = out.handover
    current = { ...c, ...out.patch }
    return out.patch
  })
  const errs = [note]
  for (const kind of alerts) errs.push(await notifyHandover({ reason: kind, contact: current, lastText: text, stopped: false }))
  if (handover) errs.push(await notifyHandover({ reason: handover, contact: current, lastText: text }))
  return errs.filter(Boolean).join('; ') || null
}
