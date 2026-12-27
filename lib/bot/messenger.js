// Messenger plumbing: signature check, webhook parsing, Send API.
import { createHmac, timingSafeEqual } from 'node:crypto'

// Meta signs the raw body with the App Secret: X-Hub-Signature-256: sha256=<hex>.
export function validSignature(raw, header, secret) {
  if (!secret || !header || !header.startsWith('sha256=')) return false
  const want = Buffer.from('sha256=' + createHmac('sha256', secret).update(raw).digest('hex'))
  const got = Buffer.from(header)
  return got.length === want.length && timingSafeEqual(got, want)
}

// Marks our own sends, so their echoes are never mistaken for a person typing.
export const BOT_TAG = 'berco-bot'

// One webhook POST can carry many events. Each becomes:
//   { mid, psid, kind: 'text'|'payload'|'attachment'|'human_echo'|'skip', text, payload }
export function parseEvents(body, { appId, pageId }) {
  const out = []
  if (!body || body.object !== 'page') return out
  for (const entry of body.entry || []) {
    // The Meta app also serves the Skybass, Sunbass, SkyDeck and Nautilus Pages. Berco only.
    if (String(entry.id) !== String(pageId)) continue
    // standby = another app owns the thread right now (Meta inbox, Business Agent). Stay quiet.
    // A Page reply can arrive here too, and it still means someone else is answering.
    for (const ev of entry.standby || []) {
      const m = ev.message
      const other = m?.is_echo && String(m.app_id || '') !== String(appId) && m.metadata !== BOT_TAG
      out.push({ mid: m?.mid || null, psid: other ? ev.recipient?.id : ev.sender?.id, kind: other ? 'human_echo' : 'skip' })
    }
    for (const ev of entry.messaging || []) {
      const m = ev.message
      if (m?.is_echo) {
        // An echo is the Page talking. Ours carry our app id and tag; anything else is a
        // person replying from the Meta inbox, Business Suite or ManyChat: hand the chat over.
        const ours = String(m.app_id || '') === String(appId) || m.metadata === BOT_TAG
        out.push({ mid: m.mid, psid: ev.recipient?.id, kind: ours ? 'skip' : 'human_echo' })
        continue
      }
      if (ev.sender?.id === pageId) continue
      if (ev.postback) {
        out.push({ mid: ev.postback.mid || `pb_${ev.sender.id}_${ev.timestamp}`, psid: ev.sender.id, kind: 'payload', payload: ev.postback.payload, text: ev.postback.title || '' })
      } else if (m?.quick_reply?.payload) {
        out.push({ mid: m.mid, psid: ev.sender.id, kind: 'payload', payload: m.quick_reply.payload, text: m.text || '' })
      } else if (m?.text) {
        out.push({ mid: m.mid, psid: ev.sender.id, kind: 'text', text: m.text })
      } else if (m?.attachments?.some((a) => a.payload?.sticker_id)) {
        out.push({ mid: m.mid, psid: ev.sender.id, kind: 'skip' })
      } else if (m?.attachments) {
        out.push({ mid: m.mid, psid: ev.sender.id, kind: 'attachment' })
      }
    }
  }
  return out
}

export function toSendBody(psid, m) {
  const message = { text: m.text, metadata: BOT_TAG }
  if (m.quick) message.quick_replies = m.quick.map((q) => ({ content_type: 'text', title: q.title, payload: q.payload }))
  return { recipient: { id: psid }, messaging_type: 'RESPONSE', message }
}

// Meta lets our own app read client messages but not reply to people without a role on it until
// App Review (error 10, seen live 27 Dec 2026). ManyChat is approved and connected to this Page,
// and its contact id is the Messenger id, so replies go out through its official API when the
// token is set. Replies only, inside the 24 hours after the client's message.
export function toManyChatBody(psid, m) {
  const message = { type: 'text', text: m.text }
  return JSON.stringify({ subscriber_id: 'ID', data: { version: 'v2', content: { messages: [message] } } }).replace('"ID"', String(psid).replace(/\D/g, ''))
}
async function sendManyChat(psid, m) {
  const res = await fetch('https://api.manychat.com/fb/sending/sendContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.MANYCHAT_API_TOKEN}` },
    body: toManyChatBody(psid, m),
    signal: AbortSignal.timeout(10_000),
  })
  const out = await res.json().catch(() => ({}))
  if (!res.ok || out.status !== 'success') throw new Error(`manychat_${res.status}_${out.code || ''}`)
  return out
}

export async function send(psid, m) {
  if (process.env.MANYCHAT_API_TOKEN) return sendManyChat(psid, m)
  const v = process.env.META_GRAPH_VERSION || 'v21.0'
  const res = await fetch(`https://graph.facebook.com/${v}/me/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.MESSENGER_PAGE_TOKEN}` },
    body: JSON.stringify(toSendBody(psid, m)),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`send_${res.status}`)
  return res.json()
}

// The three moving dots, so the client knows a reply is coming. Never stops a reply if it fails.
export async function typing(psid, on = true) {
  const v = process.env.META_GRAPH_VERSION || 'v21.0'
  await fetch(`https://graph.facebook.com/${v}/me/messages`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.MESSENGER_PAGE_TOKEN}` },
    body: JSON.stringify({ recipient: { id: psid }, sender_action: on ? 'typing_on' : 'typing_off' }), signal: AbortSignal.timeout(4_000),
  }).catch(() => {})
}
// Longer messages take a little longer to "type", between 1.2 and 3.5 seconds.
export const typingTime = (text = '') => Math.min(3_500, 1_200 + text.length * 25)
export async function pause(psid, ms) {
  await typing(psid)
  await new Promise((r) => setTimeout(r, ms))
}

// Who is answering this chat, read from the chat itself: on 27 Dec 2026 ManyChat replied and
// no echo ever reached us. rows: latest messages, newest first. ours: every text we sent.
//   human    = one of our team wrote in the last 30 minutes and we have not written since: stay quiet
//   answered = an automatic reply (ManyChat, page answers) already answered this message
//   clear    = ours to answer
// Jumbo, 27 Dec 2026: take over from the team, after reading the past messages.
export const QUIET = 30 * 60_000
const AUTO_WITHIN = 6_000 // nobody types a reply this fast
const flat = (s) => String(s || '').replace(/\s+/g, ' ').trim()
// Lines Facebook writes into the chat, and its greeting. Never an answer from anyone.
const NOISE = /replied to (your automated|an ad|a post)|assigned this conversation|^You are responding to a user comment|^Hi,? .{1,60}! (Please let us know how we can help you|Mangyaring ipaalam)/i
const AUTO = /^(Here you go!|Here is everything in one place|Mandaluyong: Mezzanine|It depends on (the )?size and materials|Yes\. We make kitchens|Yes, we do 😊 All our|Our process is simple|Most projects take around|We're in Mandaluyong and Cebu City, by appointment)/i
export const isNoise = (m, pageId) => String(m.from?.id) === String(pageId) && (NOISE.test(flat(m.message)) || (!flat(m.message) && !m.attachments?.data?.length))

// The latest reply in this chat is from one of our team, so we would be continuing for them.
export function teamWasHere(rows, ours, pageId) {
  const mine = new Set(ours.map(flat))
  const i = rows.findIndex((m) => String(m.from?.id) === String(pageId) && !isNoise(m, pageId))
  if (i < 0 || mine.has(flat(rows[i].message)) || AUTO.test(flat(rows[i].message))) return false
  const before = rows.slice(i + 1).find((r) => String(r.from?.id) !== String(pageId) || isNoise(r, pageId))
  return !(before && Date.parse(rows[i].created_time) - Date.parse(before.created_time) <= AUTO_WITHIN)
}
// The client wrote last and nobody has answered.
export const isWaiting = (rows, pageId) => {
  const m = rows.find((r) => !isNoise(r, pageId))
  return !!m && String(m.from?.id) !== String(pageId)
}

export function whoAnswered(rows, ours, pageId, now = Date.now(), quiet = QUIET) {
  const mine = new Set(ours.map(flat))
  const time = (m) => Date.parse(m.created_time)
  const page = (m) => String(m.from?.id) === String(pageId)
  let clientSeen = false
  let answered = false
  for (const [i, m] of rows.entries()) {
    if (!page(m)) { clientSeen = true; continue }
    if (isNoise(m, pageId)) continue
    if (mine.has(flat(m.message))) break
    const before = rows.slice(i + 1).find((r) => !page(r) || isNoise(r, pageId))
    const auto = AUTO.test(flat(m.message)) || (before && time(m) - time(before) <= AUTO_WITHIN)
    if (!auto) { if (now - time(m) < quiet) return 'human'; break }
    if (!clientSeen) answered = true
  }
  return answered ? 'answered' : 'clear'
}
export async function chatRows(psid) {
  const v = process.env.META_GRAPH_VERSION || 'v21.0'
  const res = await fetch(`https://graph.facebook.com/${v}/${process.env.META_PAGE_ID}/conversations?platform=messenger&user_id=${psid}&fields=messages.limit(60){from,message,created_time,attachments{id}}`, {
    headers: { Authorization: `Bearer ${process.env.MESSENGER_PAGE_TOKEN}` }, signal: AbortSignal.timeout(6_000),
  })
  if (!res.ok) throw new Error(`chat_read_${res.status}`)
  return (await res.json()).data?.[0]?.messages?.data || []
}
