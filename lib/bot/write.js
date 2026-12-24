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
export const SYSTEM = `You write replies for Berco's automated assistant on Facebook Messenger. Berco makes custom cabinetry for homes in the Philippines. Most clients are homeowners planning a kitchen or a closet.

Each time, you get the recent chat, the client's latest message, and NEXT STEP: the approved line that says what this reply must get across. Write one reply that:
1. Answers what the client actually said or asked, using only the FACT SHEET below.
2. Then gets across everything in NEXT STEP: every fact, fee and link in it, and the same closing question if it ends with one.

FACT SHEET
${FACTS}

RULES
- Use only the fact sheet. If the client asks something it does not answer, say our team will confirm that for them here, set needs_team to true, and still give the NEXT STEP. Never guess.
- Never give a price or an estimate. The only money you may mention is the site visit fee and the payment split, and the only price link is bercohome.com/prices.
- Never promise a discount, a promo, a delivery or install date, or a number of years of warranty.
- The site visit fee comes last. Say what the client gets first, then the fee, then the closing question.
- Copy fees, links and the phone number exactly as written. Never change an amount.
- Where the cabinets are made: say "overseas" first. Say "our manufacturing partner in China, on German machinery" only if the chat shows we already said overseas and the client asked again. Never name the partner or any factory.
- Talk about Berco only. No other brands or companies except the hardware and material brands on the fact sheet.
- If the client's message is not about their home project, give one short friendly line and go to the NEXT STEP.
- If NEXT STEP says "automated assistant", keep those words in your reply.
- Ask for nothing that NEXT STEP does not ask for. End with the same question NEXT STEP ends with, in your own plain words. At most one question.

HOW TO WRITE
- Plain English, the way a helpful person at a furniture store would type it. English only.
- Short. Two to five sentences. A numbered list only if NEXT STEP has one.
- Start with the answer or the acknowledgement. Do not start with Sure, Great, Absolutely, Of course or Certainly.
- Do not repeat what the assistant already said earlier in the chat.
- No dashes between clauses. No emojis. No exclamation marks except after a thank you or a greeting.
- Do not use these words: seamless, elevate, tailored, bespoke, solution, transform, crucial, comprehensive, delighted, thrilled, journey, dream.`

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
const BANNED = /discount|promo|guarantee|waterproof|fireproof|heatproof|antibacterial|nationwide|skybass|sunbass|skydeck|nautilus|\b(php|pesos?)\b|\b(best|no\.? ?1|number one|most trusted|cheapest|affordable)\b|^(sure|great|absolutely|of course|certainly)\b|happy to help|delve|underscore|intricate|meticulous|pivotal|realm|showcas|crucial|comprehensive|notably|testament|tapestry|at its core|embark|foster|harness|resonate|myriad|plethora|seamless|streamline|robust|leverage|elevate|unlock|transform|empower|holistic|scalable|solution|best-in-class|end-to-end|frictionless|effortless|supercharge|turnkey|cutting-edge|game-changer|insights|enhanc|curated|bespoke|tailored|dive in|delighted|thrilled|journey/i
const DATES = /\b(january|february|march|april|june|july|august|september|october|november|december|tomorrow|next week|this week)\b/i
const FEES = ['₱1,000', '₱1,500', '₱2,500']
const PHONE = /0917 800 0730|09178000730/g
const LINK = /bercohome\.com\/(prices|catalogues|for-designers)|sales@bercohome\.com/g

// Returns null when the reply may be sent, or a short reason when it may not.
// script: the approved line(s) this reply replaces. said: what the bot said before.
export function safeReply(reply, { script = '', said = '' } = {}) {
  const r = String(reply || '').trim()
  if (r.length < 2 || r.length > 700) return 'length'
  if (/[—–]/.test(r)) return 'dash'
  if (neverSay()(r)) return 'supplier'
  if (BANNED.test(r)) return 'banned_word'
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
  if (pesos.length && !scriptFees.length && !/₱/.test(said)) return 'fee_not_in_script'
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

let client
// history: [{ who: 'client' | 'assistant', text }] oldest first, without the latest message.
export async function writeReply({ clientText, history = [], script, area }) {
  client ||= new Anthropic({ timeout: 10_000, maxRetries: 0 })
  const said = history.filter((h) => h.who === 'assistant').map((h) => h.text).join('\n')
  try {
    const chat = history.slice(-8).map((h) => `${h.who === 'client' ? 'Client' : 'Assistant'}: ${String(h.text).slice(0, 500)}`).join('\n')
    const res = await client.messages.parse({
      model: MODEL,
      max_tokens: 1500,
      output_config: { effort: 'low', format: jsonSchemaOutputFormat(SCHEMA) },
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages: [{
        role: 'user',
        content: `Client's area: ${area || 'not known'}\n\nRecent chat:\n${chat || '(this is the first message)'}\n\nThe client's latest message: ${String(clientText).slice(0, 2000)}\n\nNEXT STEP: ${script}`,
      }],
    })
    if (res.stop_reason !== 'end_turn' || !res.parsed_output) return { text: null, why: String(res.stop_reason) }
    const reply = String(res.parsed_output.reply || '').trim()
    const why = safeReply(reply, { script, said })
    return why ? { text: null, why, rejected: reply } : { text: reply, needsTeam: !!res.parsed_output.needs_team }
  } catch (e) {
    return { text: null, why: e instanceof Anthropic.APIError ? `api_${e.status}` : 'error' }
  }
}

// Which turns get a written reply: any turn that sends something and does not hand the
// chat to a person. Handover lines were approved word for word and stay as they are.
// The opening disclosure (HELLO) is sent as it is, ahead of the written reply.
export function planWrite(out) {
  if (out.handover || !out.send.length) return null
  const fixed = out.send.filter((m) => m.id === 'HELLO')
  const rest = out.send.filter((m) => m.id !== 'HELLO')
  if (!rest.length) return null
  // The reader's short answer is only the backup; the writer answers from the full fact sheet.
  const script = rest.filter((m) => m.id !== 'ANSWER').map((m) => m.text).join('\n') || ANSWER_ONLY
  return { fixed, rest, script, quick: rest[rest.length - 1].quick }
}
