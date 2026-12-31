// Berco Messenger assistant webhook. OFF unless BOT_ENABLED=on and every credential
// is set; while off, both GET and POST answer 404 and nothing is read or sent.
//
// Flow per message: check Meta's signature on the raw body -> answer 200 at once ->
// after the response (waitUntil), claim the message id (Meta retries), lock the
// contact, read typed text with Claude, decide with flow.js, send, log, and email
// the team on a handover. A Page reply from any app but ours hands the chat to a person.
import { waitUntil } from '@vercel/functions'
import { validSignature, parseEvents, send, pause, typing, typingTime, whoAnswered, teamWasHere, isWaiting, isNoise, chatRows, missed, recentChats } from '../../../lib/bot/messenger.js'
import { read, decide, seen, unsent, alreadyAnswered, followUp, nextDay, nextDayDue, daytime } from '../../../lib/bot/simple.js'
import { away, awayText } from '../../../lib/bot/away.js'
import { isAway } from '../../../lib/bot/holiday.js'
import { claimEvent, finishEvent, withContact, logMessage, aiCallsToday, recentMessages, hasNewer, ourTexts, glance, waitingForTeam, goneQuiet, quietNextDay, finished, saveReply } from '../../../lib/bot/store.js'
import { notifyHandover } from '../../../lib/bot/notify.js'
import { botState, inTestScope, isTester } from '../../../lib/bot/config.js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const AI_CAP_PER_DAY = 60
const notFound = () => new Response('Not found', { status: 404 })

export async function GET(req) {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.get('authorization') === `Bearer ${secret}`) return Response.json({ checked: await sweep() })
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

// Every minute: a client our team was talking to has waited a minute. Continue the chat.
// Called by the Vercel schedule with CRON_SECRET, never by the public.
async function sweep() {
  if (botState() !== 'on') return 0
  const list = (await waitingForTeam()).filter((e) => inTestScope(e.psid))
  await Promise.allSettled(list.map((e) => handle({ mid: `${e.mid}:takeover`, psid: e.psid, kind: e.kind, late: true })))
  // Safety net: a message we never finished (lost connection, failed send) is tried once more.
  const waiting = missed(await recentChats(), process.env.META_PAGE_ID).filter((e) => inTestScope(e.psid))
  const done = new Set(await finished(waiting.map((e) => e.mid)))
  const lost = waiting.filter((e) => !done.has(e.mid)).slice(0, 4)
  await Promise.allSettled(lost.map((e) => handle({ mid: `${e.mid}:retry`, psid: e.psid, kind: e.kind, late: true, retry: true })))
  const quiet = daytime() ? (await goneQuiet()).filter((c) => inTestScope(c.psid) && !isTester(c.psid) && followUp(c)).slice(0, 4) : []
  await Promise.allSettled(quiet.map((c) => followUpOnce(c.psid)))
  const stale = daytime() ? (await quietNextDay()).filter((c) => inTestScope(c.psid) && !isTester(c.psid) && nextDay(c) && nextDayDue(+new Date(c.theirs))).slice(0, 4) : []
  await Promise.allSettled(stale.map((c) => followUpOnce(c.psid, true)))
  return list.length + lost.length + quiet.length + stale.length
}

// One message to a client who went quiet. Never where a person on our team answered last, and
// never twice: the id is claimed before sending, so a failed send is not repeated either.
// next: the last message, the day after.
async function followUpOnce(psid, next = false) {
  const mid = `${next ? 'nextday' : 'followup'}:${psid}`
  const id = next ? 'NEXTDAY' : 'FOLLOWUP'
  let claimed = false
  let sentOut = null
  let error = null
  try {
    await withContact(psid, async (c, tx) => {
      const f = next ? nextDay(c) : followUp(c)
      if (!f) return {}
      f.text = f.patch.last_bot = awayText(f.text)
      const rows = await chatRows(psid)
      if (whoAnswered(rows, await ourTexts(tx, psid), process.env.META_PAGE_ID, Date.now(), DAY) === 'human') return BY_PERSON()
      const theirs = rows.find((r) => String(r.from?.id) !== String(process.env.META_PAGE_ID))
      const age = Date.now() - Date.parse(theirs?.created_time)
      if (next ? !nextDayDue(Date.now() - age) : !(age > 3 * HOUR && age < 23 * HOUR)) return {}
      claimed = await claimEvent({ mid, psid, kind: 'followup' })
      if (!claimed) return {}
      await send(psid, { id, text: f.text })
      sentOut = f
      await logMessage(tx, psid, 'out', id, f.text)
      return f.patch
    })
  } catch (err) {
    error = String(err?.message || err).slice(0, 200)
    // Sent but not saved: save it again, or our own words would look like a person's.
    if (sentOut) await saveReply(psid, [{ id, text: sentOut.text }], sentOut.patch).catch(() => {})
  }
  if (claimed) await finishEvent(mid, error)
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

const WEEK = 7 * DAY
async function converse(e) {
  const photo = e.kind === 'attachment'
  const page = process.env.META_PAGE_ID
  if (e.late) {
    // Read what they wrote from the chat itself, and leave it if someone has answered since.
    const rows = await chatRows(e.psid)
    if (!isWaiting(rows, page)) return 'already_answered'
    e.text = rows.find((r) => String(r.from?.id) !== String(page))?.message || ''
  }
  const text = photo ? '[attachment]' : e.text || ''
  // People often send two short messages in a row. Wait a moment and answer them together.
  if (!photo) await Promise.all([showTyping(e.psid), new Promise((r) => setTimeout(r, e.kind === 'payload' ? 4_000 : 6_000))])
  const newer = !photo && (await hasNewer(e.mid, e.psid))
  let alerts = []
  let handover = null
  let current = null
  let note = null
  const gone = [] // what the client has already received
  let planned = null
  await withContact(e.psid, async (c, tx) => {
    const history = await recentMessages(tx, e.psid)
    if (!e.late) await logMessage(tx, e.psid, 'in', e.mid, text)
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
    const who = whoAnswered(rows, ours, page, Date.now(), e.late && !e.retry ? 0 : undefined)
    if (who === 'human') return c.status === 'human' ? {} : BY_PERSON()
    if (alreadyAnswered(who, text)) return {}
    if (c.status === 'human') {
      // A complaint or an old quotation stays with the team for a week. If a person simply
      // replied, we take over again once they have gone quiet.
      if (c.handover_reason !== 'person_replied' && (!c.handed_over_at || Date.now() - new Date(c.handed_over_at).getTime() < WEEK)) return {}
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
    const takeover = teamWasHere(rows, ours, page) && last >= 0 && gap(chat[last]) <= DAY
    const back = !takeover && (c.step ? gap(prev) > DAY : gap(before) > HOUR)
    if (takeover) c = { ...c, sent: seen(c.sent, chat) }
    const waiting = back ? [] : chat.slice(last + 1).map((h) => h.text).filter((t) => t !== '[attachment]')
    let ai = null
    if (!photo) {
      if ((await aiCallsToday(tx, e.psid)) > AI_CAP_PER_DAY) return {}
      ai = await read([...waiting, text].join('\n'), back ? chat : chat.slice(0, last + 1), { back: back || takeover })
    }
    // ManyChat has just sent them a catalogue for this word: do not send it again later.
    if (/^\s*(guide|plan)\W*$/i.test(text) && !(c.sent || []).includes('link:catalogue')) c = { ...c, sent: [...(c.sent || []), 'link:catalogue'] }
    const out = away(decide(c, ai, { back, takeover, away: isAway() }), chat.findLast((h) => h.who === 'assistant')?.text)
    if (c.status !== 'human' && !out.patch.status) out.patch.status = 'bot'
    planned = out.patch
    for (const [i, m] of out.send.entries()) {
      if (i) await pause(e.psid, typingTime(m.text))
      // They wrote again while we were typing: stop here, and the next reply answers both
      // (Maria, 28 Dec 2026: her two messages came 8 seconds apart).
      if (!e.late && (await hasNewer(e.mid, e.psid).catch(() => false))) {
        if (!i) return {}
        out.patch.sent = unsent(out.patch.sent, out.send.slice(i))
        out.alerts.forEach((k) => alerts.push(k))
        return { ...out.patch, last_bot: out.send[i - 1].text }
      }
      await send(e.psid, m)
      gone.push(m)
      await logMessage(tx, e.psid, 'out', m.id, m.text, ai?.kind || null)
    }
    if (!out.send.length && !photo) await typing(e.psid, false)
    if (out.send.length) out.patch.last_bot = out.send.at(-1).text
    if (out.handover) Object.assign(out.patch, { handover_reason: out.handover, handed_over_at: new Date() })
    alerts = out.alerts
    handover = out.handover
    current = { ...c, ...out.patch }
    return out.patch
  }).catch(async (err) => {
    if (!gone.length) throw err
    await saveReply(e.psid, gone, planned)
    note = `saved_again: ${String(err?.message || err).slice(0, 80)}`
  })
  const errs = [note]
  for (const kind of alerts) errs.push(await notifyHandover({ reason: kind, contact: current, lastText: text, stopped: false }))
  if (handover) errs.push(await notifyHandover({ reason: handover, contact: current, lastText: text }))
  return errs.filter(Boolean).join('; ') || null
}
