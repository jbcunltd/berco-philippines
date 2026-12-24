// Writes the reply the client reads, with Claude Haiku 5.5, from the fact sheet only.
// The flow (flow.js) still decides the goal and picks an approved scripted line; this
// rewrites that line so it answers what the client actually said. Every reply is
// checked by code (safeReply) before it is sent, and the scripted line goes out if
// the check fails or the call errors. Off unless BOT_WRITER=on.
import Anthropic from '@anthropic-ai/sdk'
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema'
import { FACTS } from './facts.js'
import { MODEL } from './claude.js'

// Frozen text, so the prompt cache keeps hitting.
export const SYSTEM = `You write the replies of Berco's automated assistant on Facebook Messenger. Berco makes custom cabinetry for homes in the Philippines. The assistant has one job: give correct information about Berco and book one of three things (a site visit, a free phone consultation with our architect, or a call from our team).

Each time, you get the recent chat, the client's latest message, and NEXT STEP: the approved line this reply must get across. Write one reply that:
1. Answers what the client actually said or asked, from the FACT SHEET below and nothing else.
2. Then gets across everything in NEXT STEP: every fact, fee and link in it. If NEXT STEP ends with a question, your last sentence is that same question. If it does not, ask nothing.

FACT SHEET
${FACTS}

RULES
- Use only the fact sheet. If it does not answer the client's question, set needs_team to true and leave the reply to a single word; a fixed line is sent instead. Never guess, and never say we do or do not offer something the sheet does not mention.
- No prices or estimates. The only money you may write is the site visit fee and the payment split, written with the ₱ sign exactly as on the sheet. Never repeat an amount the client typed. The only price link is bercohome.com/prices.
- If the client asks about a discount, a promo, an exact price or a date: do not use those words back. Say our team can talk about that on a call.
- Never promise a delivery or install date, or a number of years of warranty.
- The site visit fee comes last: what the client gets, then the fee, then the closing question.
- Where the cabinets are made: say "overseas". Say "our manufacturing partner in China, on German machinery" only if the chat shows the assistant already said overseas and the client asked again. Never name the partner. Never use the word factory.
- Berco is new. Never say or hint that we have finished projects, past clients or a portfolio.
- If the client only answered our question or tapped a button, do not explain or sell anything, and do not echo their answer back. Go straight to the NEXT STEP. "Thanks, [name]." is the only acknowledgement allowed.
- If the sheet has the answer, say it first, even when the answer is a no. If it does not, say only that our team will confirm that for them here.
- Describe Berco only in the sheet's own words. Do not rank what we make, and never write "we make X for [a place or a kind of home]". If you confirm the area, do it in its own short sentence.
- Never name or describe another brand or company, even when the client names it.
- Do not say what the first step is unless the client asks how it works. If they ask, the free consultation is step 1 and the site visit is step 2.
- Do not mention the site visit fee unless NEXT STEP has it or the client asks about it.
- Say "our team will confirm that for you here" only for a question the sheet does not answer, and only once. Never call yourself "the assistant".
- Add no offer, step or request that NEXT STEP does not have. Do not ask again for something the client already told us.
- Do not greet, and do not thank the client for messaging: the greeting has been sent already. Do not say you are an automated assistant unless NEXT STEP says it.
- If the message is not about their home project, one short polite line, then the NEXT STEP.

HOW TO WRITE
- Plain English, the way a helpful person at a furniture store would type it. English only, even if the client writes in Tagalog or Cebuano.
- Short: at most three sentences plus the closing question, one idea per sentence. A numbered list only if NEXT STEP has one.
- Start with the answer. Never start with Sure, Great, Absolutely, Of course, Certainly, Got it or Happy to help.
- No dashes between clauses. No emojis. No exclamation marks.
- Never use: waterproof, fireproof, specialty, specialties, love to, glad to, bring to life, seamless, elevate, tailored, bespoke, solution, transform, crucial, comprehensive, delighted, thrilled, journey, dream.`

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['reply', 'needs_team'],
  properties: { reply: { type: 'string' }, needs_team: { type: 'boolean' } },
}

// Names the assistant may never send (our manufacturing partner, above all). They are
// kept out of this repo: BOT_NEVER_SAY is a comma list set on the server.
export function neverSay(env = process.env) {
  const words = (env.BOT_NEVER_SAY || '').split(',').map((s) => s.trim().toLowerCase()).filter((s) => s.length >= 3)
  return (text) => { const t = String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return words.some((w) => t.includes(w)) }
}
const BANNED = /discount|promo|guarantee|waterproof|fireproof|heatproof|antibacterial|nationwide|skybass|nautilus|sunbass|skydeck|ikea|mandaue foam|one of our|cabinetry only|one team|exact price|\b(php|pesos?)\b|\b(best|no\.? ?1|number one|most trusted|cheapest|affordable)\b|^(sure|great|absolutely|of course|certainly)\b|happy to help|specialt|love to|glad to|bring .{0,20}to life|delve|underscore|intricate|meticulous|pivotal|realm|showcas|crucial|comprehensive|notably|testament|tapestry|at its core|embark|foster|harness|resonate|myriad|plethora|seamless|streamline|robust|leverage|elevate|unlock|transform|empower|holistic|scalable|solution|best-in-class|end-to-end|frictionless|effortless|supercharge|turnkey|cutting-edge|game-changer|insights|enhanc|curated|bespoke|tailored|dive in|delighted|thrilled|journey/i
const TAGALOG = /\b(po|ang|mga|namin|ninyo|salamat|hindi|kami|kayo|natin|opo|ug|kaayo)\b/i
const PROJECTS = /\bour (past |previous |finished |completed |recent )?(projects|portfolio|clients)\b|\bof our work\b/i
const DATES = /\b(january|february|march|april|june|july|august|september|october|november|december|tomorrow|next week|this week)\b/i
const FEES = ['₱1,000', '₱1,500', '₱2,500']
const PHONE = /0917 800 0730|09178000730/g
const LINK = /bercohome\.com\/(prices|catalogues|for-designers)|sales@bercohome\.com/g

// Returns null when the reply may be sent, or a short reason when it may not.
// script: the approved line(s) this reply replaces. said: what the bot said before.
export function safeReply(reply, { script = '', said = '', asked = '' } = {}) {
  const r = String(reply || '').trim()
  if (r.length < 2 || r.length > 700) return 'length'
  if (/[—–]/.test(r)) return 'dash'
  if (neverSay()(r)) return 'supplier'
  if (BANNED.test(r)) return 'banned_word'
  if (TAGALOG.test(r)) return 'not_english'
  if (PROJECTS.test(r)) return 'implied_projects'
  if (DATES.test(r)) return 'date'
  if (/\b\d+\s*-?\s*years?\b/i.test(r)) return 'years'
  if (/chin(a|ese)/i.test(r) && !/overseas/i.test(said)) return 'china_too_early'
  if (/factory/i.test(r)) return 'factory'
  // Money: only the visit fees, and only when the approved line carries them.
  const rest = r.replace(PHONE, '').replace(LINK, '')
  const pesos = rest.match(/₱\s?[\d,.]+/g) || []
  if (pesos.some((p) => !FEES.includes(p.replace(/\s/g, '').replace(/[.,]$/, '')))) return 'price'
  // Any other amount or phone number: 350k, 350,000, P5000, or nine or more digits in a row of groups.
  const bare = rest.replace(/₱\s?[\d,]+/g, '')
  if (/\bP\s?\d|\d\s?k\b|\d{5,}|\d{1,3},\d{3}|(\d[\s().-]*){9,}/i.test(bare)) return 'number'
  if (/(https?:\/\/|www\.|\.com|\.ph)/i.test(rest)) return 'link'
  const scriptFees = FEES.filter((f) => script.includes(f))
  if (scriptFees.some((f) => !r.includes(f))) return 'fee_missing'
  // The fee is only raised by the message that offers the visit, or when the client asks about it.
  const feeAsked = /₱/.test(said) || /fee|how much|magkano|cost|bayad/i.test(asked)
  if ((pesos.length || /\bfee\b/i.test(r)) && !scriptFees.length && !/\bfee\b/i.test(script) && !feeAsked) return 'fee_not_in_script'
  if (/(start|begin|first step)[^.]{0,40}site visit/i.test(r)) return 'step_order'
  if ((r.match(/(will|can) confirm/gi) || []).length > 1) return 'repeats_itself'
  if (scriptFees.length) {
    // The fee is stated last: nothing but the closing question may follow it.
    const after = r.slice(r.lastIndexOf('₱')).split(/(?<=[.!?])\s+/).slice(1)
    if (after.length > 1) return 'fee_not_last'
  }
  for (const must of ['bercohome.com/prices', 'automated assistant']) {
    if (script.includes(must) && !r.includes(must)) return 'missing:' + must
  }
  const q = (r.match(/\?/g) || []).length
  if (q > 1) return 'two_questions'
  if (/\?\s*$/.test(script.trim()) !== /\?\s*$/.test(r)) return 'closing_question'
  return null
}

export const ANSWER_ONLY = 'Answer the question. Do not ask anything.'

const HINTS = {
  length: 'it is too long',
  dash: 'it has a dash',
  date: 'it names a date or a week',
  years: 'it gives a number of years',
  china_too_early: 'say overseas, not the country',
  factory: 'do not use the word factory',
  price: 'the only amount allowed is the site visit fee from NEXT STEP',
  number: 'it has an amount or number that is not on the fact sheet; never repeat an amount the client typed',
  link: 'it has a link that is not allowed',
  fee_missing: 'the site visit fee from NEXT STEP is missing or changed',
  fee_not_in_script: 'do not mention the site visit fee here',
  fee_not_last: 'the fee must come last, with only the closing question after it',
  two_questions: 'ask one question only',
  closing_question: 'end with the question NEXT STEP ends with, and ask nothing if it has none',
  not_english: 'write in English only',
  implied_projects: 'do not hint at finished projects or past work',
  supplier: 'never name our manufacturing partner',
  step_order: 'the free consultation is the first step, not the site visit; do not say what comes first unless asked',
  repeats_itself: 'say that our team will confirm only once',
}
const hint = (why, reply) => why === 'banned_word' ? `do not use "${reply.match(BANNED)?.[0]}"`
  : why.startsWith('missing:') ? `it must include "${why.slice(8)}"` : HINTS[why] || 'it breaks a rule'

let client
// history: [{ who: 'client' | 'assistant', text }] oldest first, without the latest message.
// justSent: fixed lines (the opening greeting) going out ahead of this reply.
export async function writeReply({ clientText, history = [], script, area, justSent = [] }) {
  client ||= new Anthropic({ timeout: 8_000, maxRetries: 0 })
  const said = [...history.filter((h) => h.who === 'assistant').map((h) => h.text), ...justSent].join('\n')
  const chat = history.slice(-8).map((h) => `${h.who === 'client' ? 'Client' : 'Assistant'}: ${String(h.text).slice(0, 500)}`).join('\n')
  const messages = [{
    role: 'user',
    content: `Client's area: ${area || 'not known'}\n\nRecent chat:\n${chat || '(none, this is their first message)'}\n\nThe client's latest message: ${String(clientText).slice(0, 2000)}\n${justSent.length ? `\nAlready sent just now, ahead of your reply: ${justSent.join(' ')}\n` : ''}\nNEXT STEP: ${script}`,
  }]
  let last = { text: null, why: 'error' }
  try {
    // One retry: the draft goes back with the rule it broke.
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await client.messages.parse({
        model: MODEL,
        max_tokens: 1500,
        output_config: { effort: 'low', format: jsonSchemaOutputFormat(SCHEMA) },
        system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
        messages,
      })
      if (res.stop_reason !== 'end_turn' || !res.parsed_output) return { text: null, why: String(res.stop_reason) }
      const reply = String(res.parsed_output.reply || '').trim()
      const why = safeReply(reply, { script, said, asked: clientText })
      if (!why) return { text: reply, needsTeam: !!res.parsed_output.needs_team, tries: attempt + 1 }
      last = { text: null, why, rejected: reply }
      messages.push({ role: 'assistant', content: JSON.stringify(res.parsed_output) },
        { role: 'user', content: `That reply cannot be sent: ${hint(why, reply)}. Write it again, following every rule.` })
    }
    return last
  } catch (e) {
    return { ...last, why: e instanceof Anthropic.APIError ? `api_${e.status}` : last.rejected ? last.why : 'error' }
  }
}

// Only a client's question gets a written reply (Jumbo, 25 Dec 2026: keep it simple).
// Every booking message stays fixed, word for word as approved.
export const writes = (out) => !out.handover && out.send.some((m) => m.id === 'ANSWER')
