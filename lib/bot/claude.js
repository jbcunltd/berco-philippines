// Reads one typed Messenger message with Claude Haiku 5.5: what the client wants,
// any area/name/phone they gave, and, for a plain question, a 1-2 sentence answer
// from the fact sheet. The flow (flow.js) decides what to send; Claude never writes
// the script lines, only the short answer, and that answer must pass safeAnswer().
import Anthropic from '@anthropic-ai/sdk'
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema'

export const MODEL = 'claude-haiku-5-5'

// Frozen text: no dates, names or ids, so the prompt cache keeps hitting.
export const SYSTEM = `You read messages sent to Berco on Facebook Messenger. Berco makes custom cabinetry in the Philippines: kitchens, closets and wardrobes, vanities, and built-ins. An automated assistant replies with fixed messages; your job is to read one client message and fill in the fields.

FACT SHEET. Answer only from these facts.
- Site visit: ₱1,000 in Metro Manila, Cebu City and Mandaue, taken off the order. Lapu-Lapu and other Cebu cities: ₱1,500 to ₱2,500 depending on the distance, exact fee confirmed before booking. Areas near Metro Manila: fee confirmed before booking. Davao, Cagayan de Oro and towns reached by plane or boat: discussed case by case.
- The site visit includes a site measurement and the first 3D design of the space.
- The quote comes within 7 working days of measuring.
- Timeline: 45 to 90 days from design approval and down payment, about 45 days for smaller projects.
- A free consultation with our architect, by phone.
- Price ranges are on bercohome.com/prices. Give no other prices.
- Phone: 0917 800 0730.
- Materials and hardware are made overseas.

INTENT, pick one:
- question: a general question the fact sheet answers.
- project: says what they want made (a kitchen, a closet, a room).
- has_plan / needs_design: says they already have a plan, or want Berco to design it.
- wants_visit: wants a site visit or measurement.
- wants_architect: wants to talk to the architect.
- details: sends their name, mobile number, email or address.
- complaint: a problem with an existing order, install or delivery.
- existing_quote: asks about a quote Berco already sent.
- human_needed: asks for a person, an exact price, a discount, a delivery or install date, warranty terms, or anything the fact sheet does not answer.
- smalltalk: thanks, ok, emojis, greetings with nothing else.
- other: none of these.

AREA: if they name where the project is, map it: metro_manila, near_metro_manila (Cavite, Laguna, Bulacan, Rizal and similar), cebu_core (Cebu City, Mandaue), cebu_other (Lapu-Lapu, Talisay, Consolacion and other Cebu towns reached by road), cebu_island (Bantayan, Camotes, Malapascua and other Cebu towns reached by boat), davao, cdo (Cagayan de Oro), other. Otherwise none. Put the place they typed in city.

ANSWER: only when intent is question. One or two short sentences, plain English, from the fact sheet, the way a shop assistant would say it. The assistant adds the greeting and the next question itself, so: no greeting, no question, no call to action, and do not start with Sure, Great, Absolutely, Of course or Happy to help. Just the fact. No em-dash. No price except the site visit fee and the bercohome.com/prices link. For the site visit fee, use the client's area if it is given below; if the area is not known, say the fee depends on the location: ₱1,000 in Metro Manila, Cebu City and Mandaue, and ₱1,500 to ₱2,500 elsewhere in Cebu. Give the timeline only as a range with its start point (45 to 90 days from design approval and down payment). Never promise a date, a discount or a warranty. If the fact sheet does not answer it, use human_needed and leave answer empty.

DETAILS: put any name, mobile number, email and project address they sent in name, phone, email and address, copied as they wrote them.

Leave any field you cannot fill as an empty string.`

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['intent', 'area', 'city', 'name', 'phone', 'email', 'address', 'answer'],
  properties: {
    intent: {
      type: 'string',
      enum: ['question', 'project', 'has_plan', 'needs_design', 'wants_visit', 'wants_architect',
        'details', 'complaint', 'existing_quote', 'human_needed', 'smalltalk', 'other'],
    },
    area: {
      type: 'string',
      enum: ['metro_manila', 'near_metro_manila', 'cebu_core', 'cebu_other', 'cebu_island', 'davao', 'cdo', 'other', 'none'],
    },
    city: { type: 'string' },
    name: { type: 'string' },
    phone: { type: 'string' },
    email: { type: 'string' },
    address: { type: 'string' },
    answer: { type: 'string' },
  },
}

const SAFE_FALLBACK = { intent: 'human_needed', area: 'none', city: '', name: '', phone: '', email: '', address: '', answer: '' }

// The answer is the only free text the bot sends, so it is checked by code, not trust.
const BANNED = /discount|warranty|guarantee|china|chinese|factory|\b(php|pesos?)\b|^(sure|great|absolutely|of course|hi|hello|hey)\b|happy to help|delve|underscore|intricate|meticulous|pivotal|realm|showcas|crucial|comprehensive|notably|testament|tapestry|at its core|embark|foster|harness|resonate|myriad|plethora|seamless|streamline|robust|leverage|elevate|unlock|transform|empower|holistic|scalable|solution|best-in-class|end-to-end|frictionless|effortless|supercharge|turnkey|cutting-edge|game-changer|insights|enhanc|curated|bespoke|tailored|dive in/i
const ALLOWED_TOKENS = /₱1,000|₱1,500|₱2,500|0917 800 0730|09178000730|bercohome\.com\/prices/g
export function safeAnswer(a) {
  if (!a || a.length > 320) return false
  if (/[—–?]/.test(a)) return false
  if (BANNED.test(a.trim())) return false
  const rest = a.replace(ALLOWED_TOKENS, '')
  if (/₱|\bP\s?\d|\d\s?k\b|\d{3,}|\d,\d/i.test(rest)) return false
  return true
}

let client
export async function readMessage({ text, lastBotLine, area }) {
  client ||= new Anthropic({ timeout: 12_000, maxRetries: 1 })
  try {
    const res = await client.messages.parse({
      model: MODEL,
      max_tokens: 2000,
      output_config: { effort: 'low', format: jsonSchemaOutputFormat(SCHEMA) },
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages: [{
        role: 'user',
        content: `Client's area: ${area || 'not known'}\n\nThe assistant last said: ${lastBotLine || '(nothing yet)'}\n\nThe client wrote: ${text.slice(0, 2000)}`,
      }],
    })
    if (res.stop_reason !== 'end_turn' || !res.parsed_output) return { ...SAFE_FALLBACK, why: res.stop_reason }
    const ai = { ...res.parsed_output }
    if (ai.intent === 'question' && !safeAnswer(ai.answer)) return { ...ai, intent: 'human_needed', answer: '', why: 'unsafe_answer' }
    return ai
  } catch (e) {
    if (e instanceof Anthropic.APIError) return { ...SAFE_FALLBACK, why: `api_${e.status}` }
    return { ...SAFE_FALLBACK, why: 'error' }
  }
}
