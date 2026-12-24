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
    for (const ev of entry.standby || []) out.push({ mid: ev.message?.mid || null, psid: ev.sender?.id, kind: 'skip' })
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
        out.push({ mid: ev.postback.mid || `pb_${ev.sender.id}_${ev.timestamp}`, psid: ev.sender.id, kind: 'payload', payload: ev.postback.payload })
      } else if (m?.quick_reply?.payload) {
        out.push({ mid: m.mid, psid: ev.sender.id, kind: 'payload', payload: m.quick_reply.payload })
      } else if (m?.text) {
        out.push({ mid: m.mid, psid: ev.sender.id, kind: 'text', text: m.text })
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

export async function send(psid, m) {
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
