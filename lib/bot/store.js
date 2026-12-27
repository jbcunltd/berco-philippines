// Postgres access for the bot. Parameters are always bound by the postgres tag.
import postgres from 'postgres'

let sql
const db = () => (sql ||= postgres(process.env.BERCO_BOT_DB_URL, { prepare: false, max: 1, ssl: 'require', idle_timeout: 5 }))

// True only the first time a message id is seen.
export async function claimEvent(e) {
  const rows = await db()`insert into berco_bot.events (mid, psid, kind) values (${e.mid}, ${e.psid}, ${e.kind})
                          on conflict (mid) do nothing returning mid`
  return rows.length === 1
}
export const finishEvent = (mid, error = null) =>
  db()`update berco_bot.events set processed_at = now(), error = ${error} where mid = ${mid}`

const COLS = ['status', 'step', 'area', 'path', 'pending', 'name', 'phone', 'email', 'address', 'sent', 'last_bot', 'handover_reason', 'handed_over_at']

// Runs fn with the contact row locked, so two messages from one client cannot race.
// fn returns a patch; only known columns are written.
export function withContact(psid, fn) {
  return db().begin(async (tx) => {
    await tx`insert into berco_bot.contacts (psid) values (${psid}) on conflict (psid) do nothing`
    const [c] = await tx`select * from berco_bot.contacts where psid = ${psid} for update`
    const patch = (await fn(c, tx)) || {}
    const set = Object.fromEntries(Object.entries(patch).filter(([k]) => COLS.includes(k)))
    if (Object.keys(set).length) {
      await tx`update berco_bot.contacts set ${tx(set, Object.keys(set))}, updated_at = now() where psid = ${psid}`
    }
  })
}

export const logMessage = (tx, psid, direction, ref, body, intent = null) =>
  tx`insert into berco_bot.messages (psid, direction, ref, body, intent) values (${psid}, ${direction}, ${ref}, ${body}, ${intent})`

// Per-client daily cap on Claude calls, counted in the database (a counter in memory
// does nothing on Vercel, where each request can land on a fresh instance).
export async function aiCallsToday(tx, psid) {
  const [r] = await tx`update berco_bot.contacts
      set ai_calls = case when ai_day = current_date then ai_calls + 1 else 1 end, ai_day = current_date
      where psid = ${psid} returning ai_calls`
  return r.ai_calls
}

// The last few lines of a chat, oldest first, for the reply writer. Rejected drafts
// (ref AI_REJECTED) are kept for review but are not part of what the client saw.
export async function recentMessages(tx, psid, n = 9) {
  const rows = await tx`select direction, body from berco_bot.messages
      where psid = ${psid} and (ref is null or ref not like 'AI_REJECTED%') order by id desc limit ${n}`
  return rows.reverse().map((r) => ({ who: r.direction === 'in' ? 'client' : 'assistant', text: r.body }))
}

// Clients whose last message has waited for our team for 10 minutes (and under 12 hours).
export async function waitingForTeam() {
  return db()`select e.mid, e.psid, e.kind from berco_bot.events e join berco_bot.contacts c on c.psid = e.psid
      where c.status = 'human' and c.handover_reason = 'person_replied' and e.kind in ('text', 'payload', 'attachment')
        and e.mid not like '%:takeover' and e.received_at between now() - interval '12 hours' and now() - interval '10 minutes'
        and not exists (select 1 from berco_bot.events n where n.psid = e.psid and n.received_at > e.received_at and n.kind in ('text', 'payload', 'attachment'))
      order by e.received_at limit 6`
}

// True when the client has already sent something newer: that message answers for both.
export async function hasNewer(mid, psid) {
  const r = await db()`select 1 from berco_bot.events e join berco_bot.events me on me.mid = ${mid}
      where e.psid = ${psid} and e.received_at > me.received_at and e.kind in ('text', 'payload') limit 1`
  return r.length > 0
}
export async function ourTexts(tx, psid) {
  const r = await tx`select body from berco_bot.messages where psid = ${psid} and direction = 'out'
      and (ref is null or ref not like 'AI_REJECTED%') order by id desc limit 40`
  return r.map((x) => x.body)
}
// Before the chat is locked: is the assistant the one answering here, and what has it sent.
export async function glance(psid) {
  const [c] = await db()`select status from berco_bot.contacts where psid = ${psid}`
  return { status: c?.status || 'bot', ours: await ourTexts(db(), psid) }
}
