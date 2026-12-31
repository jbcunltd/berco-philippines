// The simple assistant (Jumbo, 27 Dec 2026: "simple answers like manychat style. No drama.
// Just respond and gather info."). Every turn is at most two short messages: the answer,
// then one question. Claude only reads the message; the wording below is fixed.
// What we know is kept in contacts.sent as "space=Kitchen"; ASK:<slot> counts the asking.
import Anthropic from '@anthropic-ai/sdk'
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema'
import { FACTS } from './facts.js'
import { MODEL, safeAnswer, TEAM_WILL_CONFIRM } from './claude.js'
import { safeReply, ANSWER_ONLY } from './write.js'
import { validPhone } from './flow.js'
import { asksAway, awayFact } from './holiday.js'
import { feeFor, feeLine } from './visitFees.js'

// Jumbo, 27 Dec 2026: no "automated assistant" in the greeting. If they ask, we say so (ANSWERS.are_you_bot).
export const HELLO = 'Hi, my name is Jan.'
export const HELLO_AGAIN = 'Hi again, this is Jan.'
export const CONTINUE = 'Our team will continue with you here.'
export const RECAP = (s, p) => `We have your project in our notes: ${[s, p].filter(Boolean).join(', ')}.`
const VISIT_LINK = 'https://bercohome.com/site-visit'
export const ANSWERS = {
  price: 'It depends on the size and materials. You can view our price ranges here: https://www.bercohome.com/prices',
  // Jumbo, 28 Dec 2026: no minimum; acknowledge it and give the price ranges.
  min_order: "We don't have a minimum order. You can view our price ranges here: https://www.bercohome.com/prices",
  min_order_again: "We don't have a minimum order.",
  own_price: "Please send us your layout or a photo with measurements, and we'll give you a free price range.",
  discount: 'Our team can talk about that with you.',
  process: 'We visit and measure, make your 3D design and quotation, then build and install.',
  // A yes or no question gets a yes first (Jumbo on Maria's chat, 28 Dec 2026).
  services: 'Yes, we do.',
  timeline: '45 to 90 days, depending on the space and finish, after you approve the design and pay the down payment. The exact number of days will be in your quotation.',
  // "When can I get the quotation" got the 45 to 90 days (30 Dec 2026).
  quote_time: 'Within 7 working days after we measure your space.',
  materials: 'Our standard cabinets are plywood, with Blum and Hettich hardware. Full aluminum, MDF and particle board are also available.',
  other_materials: 'Sure. Aside from plywood, we also make cabinets in full aluminum, MDF or particle board.',
  made_where: 'We make them overseas on German machinery, and our own team installs them.',
  made_where_again: "They're made by our manufacturing partner in China, on German machinery.",
  catalogue: 'You can view our catalogues here: https://www.bercohome.com/catalogues',
  // They asked a second time (Lucille, 28 Dec 2026): give the other page, never only "Okay."
  catalogue_again: 'You can view our 2026 catalogue here: https://www.bercohome.com/for-designers',
  warranty: "Yes. It follows the manufacturer's warranty, and the terms are in your quotation.",
  showroom: 'Yes, in Mandaluyong, by appointment.',
  address: "We're located here: Mezzanine, 322 Sto. Rosario, Brgy. Plainview, Mandaluyong, one street from City Hall. In Cebu, Gen. Lim St., Villa Aurora, Brgy. Kasambagan, Cebu City, near Albur's. Both by appointment.",
  location: "We're in Mandaluyong and Cebu City, by appointment.",
  coverage: 'We currently serve Metro Manila, nearby provinces and Cebu.',
  hardware_only: 'We only sell them with our cabinets.',
  finished_projects: "Berco is a new brand, so we don't have finished projects to show yet. You can see samples in our showroom.",
  visit_fee: `It depends on your city. You can see the amount and book here: ${VISIT_LINK}`,
  site_visit: `Yes. You can see the amount for your city and book here: ${VISIT_LINK}`,
  consultation: "Yes, it's free with our architect.",
  available: "Yes, we're open for new projects.",
  // "Are you open on Dec 29" got the line above (29 Dec 2026).
  hours: 'Our hours are Monday to Friday, 9am to 6pm, and Saturday, 9am to 12nn. Showroom visits are by appointment.',
  not_ours: 'Berco makes cabinets and interiors. For other work, our team can check for you here.',
  are_you_bot: "I'm Jan, Berco's automated chat assistant. Our team can also message you here.",
  why_ask: 'So our team can reach you about your project. You can also continue here in chat.',
  custom: 'Yes, we make cabinets to your measurements.',
}
// Jumbo, 28 Dec 2026: a client outside our areas is told so at once. No more questions, no call offer, no alarm.
export const OUTSIDE = (place) => `Thank you for letting us know. We're sorry, we don't serve ${place && place.length <= 40 ? place : 'your area'} yet.`
export const ACK = {
  space: 'Okay.',
  place: 'Noted on that.',
  layout_no: 'Okay. We can also visit and measure the space.',
  layout_yes: 'Okay. Please send it here when you can.',
  photos_yes: 'Okay. You can send them here anytime.',
  photos_no: 'No problem.',
  build: 'Noted.',
  design: 'Noted on that. You can view our catalogues here: https://www.bercohome.com/catalogues',
  budget: "Noted on that. We usually work around our client's budget. You can also view our price ranges here: https://www.bercohome.com/prices",
  budget_short: "Noted on that. We usually work around our client's budget.",
  photo: 'Got it, thank you.',
  when: 'No problem.',
  contact: 'Okay, thank you.',
  other: 'Okay.',
  showroom_yes: 'Sure. Our showroom is by appointment.',
  showroom_no: 'No problem.',
  person: 'Sure. Our team will message you here.',
  complaint: "Sorry to hear that. Our team will check this and message you here.",
  existing_quote: 'Okay. Our team will continue with you here.',
  choice_visit: `Sure. You can see the amount for your city and book here: ${VISIT_LINK}`,
  choice_call: 'Sure. Our architect can call you for free.',
  call_time: 'Sure, noted on the time. Our architect can call you for free.',
}
export const ASK = {
  space: 'Which space are you planning cabinets for?',
  place: 'Where is your project located?',
  photos: 'Do you have photos of the space?',
  layout: 'Do you already have a layout or plan from your designer?',
  build: 'Is this for a new construction or renovation?',
  design: 'Do you have a design or colour in mind?',
  budget: 'Do you have a budget in mind?',
  // Jumbo, 27 Dec 2026: name, number and address only after they want a visit or a call.
  contact: 'May I have your name and mobile number?',
  phone: 'May I have your mobile number?',
  address: 'May I have the complete address for the site visit?',
  choice: 'May we call you?',
  visit: 'Would you like to schedule a site visit?',
  showroom: 'Would you like to visit our showroom?',
  showroom_day: 'What day would you like to visit?',
  call_time: 'What is a good time to call you?', // Jumbo, 28 Dec 2026: for the call request email
  person: 'Would you like us to call you?',
}
// Jumbo, 28 Dec 2026: "get to our goals faster". Two questions, then the free call. After the
// number we stop: the architect asks about the build, design and budget on the call.
export const OFFER = (space) => `Our architect can call you for free to talk about your ${/^(the |my |our )?(kitchen|closet|wardrobe|vanity|bathroom|bedroom|living room|laundry|pantry)s?$/i.test(space || '') ? space.replace(/^(the|my|our) /i, '').toLowerCase() : 'project'}.`
// Asked the price and has no plan: we need the measurements (Jumbo on Genelle's chat, 28 Dec 2026).
export const OFFER_VISIT = 'We can visit, measure your space and make your 3D design.'
// Jumbo, 31 Dec 2026 ("Ok" to both): the visit is tied to what they asked, and we repeat back
// what they told us before the offer.
// One sentence: "we need your measurements" read as a request to send them (critic, 31 Dec 2026).
export const OFFER_VISIT_PRICE = 'For an exact price, we can visit, measure your space and make your 3D design.'
const ROOM = /^(the |my |our )?(kitchen|closet|wardrobe|vanity|bathroom|bedroom|living room|laundry|pantry)s?$/i
// Jumbo, 31 Dec 2026: 45 to 90 days, by the space they told us. The finish (lacquer curing) is settled in the quotation.
export const TIMELINE = (sent) => {
  const space = known(sent, 'space') || ''
  const end = 'after you approve the design and pay the down payment. The exact number of days depends on the finish and will be in your quotation.'
  if (/\b(whole|entire|full|buong)\b.*\b(house|home|condo|unit|bahay)\b/i.test(space)) return `About 90 days for a whole home, ${end}`
  if (!ROOM.test(space)) return ANSWERS.timeline
  const room = space.toLowerCase().replace(/^(the |my |our )/, '').replace(/s$/, '').replace('laundry', 'laundry room').replace('vanitie', 'vanity')
  return `From 45 days for a ${room}, ${end}`
}
// Only the room and the place. "No plan yet" said back to a client read as a mark against them.
export const SUMMARY = (sent) => {
  const [space, place] = [known(sent, 'space'), known(sent, 'place')]
  if (!place || place.length > 30 || /\d/.test(place) || !ROOM.test(space || '')) return ''
  const text = `${space.replace(/^(the |my |our )/i, '')} in ${place}.`
  return text[0].toUpperCase() + text.slice(1)
}
// Jumbo, 28 Dec 2026: "For all calls we can just set the request for call." No name or number
// asked: the alarm goes out and our team calls in this chat.
export const CALL_HERE = 'Sure. Our team will call you here in Messenger.'
export const CALL_THEN = 'Noted on the time. Our team will call you here in Messenger.'
export const FILES = 'If you have photos or a plan, you can send them here anytime.'
export const END = {
  visit: ['Okay, thank you.', 'Our team will message you here to set the schedule.'],
  showroom: ['Noted on that.', 'Our team will message you here to set the schedule.'],
  call: ['Okay, thank you.', 'Our team will call you to set the time.'],
  call_time: ['Okay, thank you.', 'Our team will call you then.'],
  no: ['Okay, thank you.', `When you're ready, you can book a site visit here: ${VISIT_LINK}`],
  person: ['Okay, thank you.', 'Our team will message you here.'],
}

// From Jumbo's own chats, 27 Dec 2026: when they are not ready, one friendly line and no more questions.
export const SOFT = {
  declined: 'Fair enough. You can view our price ranges here to know ahead: https://www.bercohome.com/prices',
  // They already have that link (Jumbo, 27 Dec 2026: "Answered the client twice on price range").
  declined_short: 'Fair enough. Thank you for your time.',
  later_short: 'Sure, no problem. You can message us here anytime.',
  again: 'No problem. You can message us here anytime.',
  later: 'Sure, no problem. In the meantime, feel free to check our catalogues here: https://www.bercohome.com/catalogues',
}

// "Hm" is how Filipinos write "how much" (Jumbo, 27 Dec 2026). A fixed rule, never left to the reading.
const PRICE_WORDS = /(^|[^a-z])(hm|h\.m\.?|how ?much|mag ?kano|magkanu|mgkno|mgkano|magkno|mkano|tag ?pila|presyo|price)([^a-z]|$)/i
// Misspelled "price" (Camille, 28 Dec 2026: "Kitchen cabinets proces pls"). "Process" spelled right stays a process question.
const PRICE_TYPO = /(^|[^a-z])(proces|procs|prcies?|prices?s|pirces?|priecs?|prise|prises|prizes?|preice|prics?|presyu)([^a-z]|$)/i
export function fixPrice(text, ai) {
  if (PRICE_TYPO.test(text) && ['question', 'info', 'smalltalk'].includes(ai.kind) && ['none', 'other', 'custom', 'process'].includes(ai.topic)) {
    return { ...ai, kind: 'question', topic: 'price', answer: '' }
  }
  if (PRICE_WORDS.test(text) && ['question', 'info', 'smalltalk'].includes(ai.kind) && ['none', 'other', 'custom'].includes(ai.topic)) {
    return { ...ai, kind: 'question', topic: 'price', answer: '' }
  }
  return ai
}

// Jumbo's checklist, shortened 28 Dec 2026. Contact and address come in only after a yes.
// 29 Dec 2026: 23 of 39 clients stopped at the first question. One question now, where, then the site visit.
const SLOTS = ['place', 'choice']
const EVER_ASKED = [...SLOTS, 'space', 'photos', 'layout', 'build', 'design', 'budget', 'address'] // chats started before 28 Dec
// They are already asking for what the call gives them: offer it now (Josephine, 28 Dec 2026).
const READY = ['visit_fee', 'own_price', 'process', 'consultation']
const SEE_US = ['location', 'address', 'showroom', 'hours'] // they want to come to us: invite them, once
const PRICING = ['price', 'own_price'] // the price ranges first, always
const FILES_TOGETHER = 60_000 // several photos sent at once get one reply
const known = (sent, k) => sent.find((s) => s.startsWith(k + '='))?.slice(k.length + 1)
export const details = (c) => Object.fromEntries(['space', 'photos', 'layout', 'choice', 'showroom', 'call_time', 'build', 'design', 'budget', 'when'].map((k) => [k, known(c.sent || [], k) || '']))

// ai: the reading below, or null for a photo. Returns the same shape as flow.js decide().
// back: they wrote to us before (days, months or years ago). We keep what they told us,
// and anyone who already has a quotation or an order goes to the team, never to question one.
// A house that is not built yet has no space to photograph or measure (Mike, 28 Dec 2026: "Just bought lot").
const hasPlan = (sent) => ['yes', 'file sent'].includes(known(sent, 'layout')) || known(sent, 'photos') === 'file sent'
// Whether the plan question is still owed before the call offer. Not when they sent files.
const planFirst = (sent) => known(sent, 'layout') === undefined && !sent.includes('ASK:layout') && known(sent, 'photos') !== 'file sent'
const notBuilt = (sent) => /new|construct|lot\b|not built/i.test(known(sent, 'build') || '') && !/renov/i.test(known(sent, 'build'))

// What the chat itself already shows, so a link or photo is not asked for or sent again.
export function seen(sent, chat) {
  const out = [...(sent || [])]
  const add = (k) => { if (!out.includes(k)) out.push(k) }
  if (chat.some((h) => h.who === 'assistant' && h.text.includes('bercohome.com/catalogues'))) add('link:catalogue')
  if (chat.some((h) => h.who === 'assistant' && h.text.includes('bercohome.com/prices'))) add('link:price')
  if (chat.some((h) => h.who === 'client' && h.text === '[attachment]') && known(out, 'photos') === undefined) out.push('photos=file sent')
  return out
}

// A question we stopped before sending was never asked.
export function unsent(sent, left) {
  const out = [...(sent || [])]
  for (const { id } of left) { const i = out.lastIndexOf(id); if (id.startsWith('ASK:') && i >= 0) out.splice(i, 1) }
  return out
}

export function decide(contact, ai, { back = false, takeover = false, now = Date.now(), away = false } = {}) {
  // away: the team is on holiday, so the day of a call is already set (holiday.js).
  // takeover: our team was in this chat, and we continue it. No greeting, nothing asked twice.
  const c = { ...contact, sent: contact.sent || [] }
  const out = { send: [], patch: {}, handover: null, alerts: [] }
  if (c.status === 'human') return out
  const sent = back ? c.sent.filter((s) => !/^(ASK:|ALERT:|person$|skipvisit$|when=|choice=|call_time=|offer=)/.test(s)) : takeover ? c.sent.filter((s) => !s.startsWith('ASK:')) : [...c.sent]
  const isNew = !takeover && (!c.step || back)
  const has = (k) => known(sent, k) !== undefined
  const put = (k, v) => { if (v && !has(k)) { sent.push(`${k}=${String(v).trim().slice(0, 120)}`); return true } return false }
  const alert = (k) => { if (!sent.includes('ALERT:' + k)) { sent.push('ALERT:' + k); out.alerts.push(k) } }
  const say = (id, text) => out.send.push({ id, text })
  const finish = () => {
    out.patch.sent = sent
    if (isNew && out.send.length) out.send[0] = { ...out.send[0], text: `${back ? HELLO_AGAIN : HELLO} ${out.send[0].text}`.trim() }
    return out
  }
  const asked = back || takeover ? null : c.step
  // They came back after our last message: the questions and offers start again.
  if (asked === 'planning') for (let i = sent.length - 1; i >= 0; i--) if (/^(ASK:|offer=|skipvisit$)/.test(sent[i])) sent.splice(i, 1)
  let wants = false // they just asked for a visit or a call
  let moved = false // outside our areas before, now a place we serve
  let newTime = false // they just told us when to call

  if (!ai) { // a photo or file
    alert('plan_received')
    const at = sent.findIndex((s) => s.startsWith('file_at='))
    const recent = at >= 0 && now - Number(sent[at].slice(8)) < FILES_TOGETHER
    if (at >= 0) sent.splice(at, 1)
    sent.push(`file_at=${now}`)
    if (recent) { out.patch.sent = sent; return out }
    // They said yes to photos and send them one question later: still the photos.
    const owed = known(sent, 'photos') === 'yes' && at < 0
    if (!owed) put(asked === 'layout' ? 'layout' : 'photos', 'file sent')
    say('ACK', ACK.photo)
  } else {
    // Asking for a visit is wanting one. Only asking what it costs (visit_fee) is not.
    if (ai.kind === 'question' && ai.topic === 'site_visit' && !ai.choice) ai = { ...ai, choice: 'visit' }
    // A consultation is a call with the architect: same steps, same alarm.
    if (ai.choice === 'consult') ai = { ...ai, choice: 'call' }
    if (ai.name && !c.name) out.patch.name = ai.name.trim()
    if (validPhone(ai.phone)) out.patch.phone = ai.phone.trim()
    if (ai.kind === 'complaint' || ai.kind === 'existing_quote') {
      say('HANDOVER', ACK[ai.kind])
      Object.assign(out.patch, { status: 'human', step: 'handed_over' })
      out.handover = ai.kind
      return finish()
    }
    // Their project is somewhere we do serve after all: start again from there.
    if (sent.includes('outside') && ai.place && ai.area === 'served') {
      for (const k of ['outside', 'place=', 'fee']) { const i = sent.findIndex((s) => s.startsWith(k)); if (i >= 0) sent.splice(i, 1) }
      moved = true
    }
    const got = []
    if (put('space', ai.space)) got.push('space')
    if (put('place', ai.place)) { got.push('place'); out.patch.address = ai.place.trim() }
    if (put('photos', ai.photos)) got.push(ai.photos === 'no' ? 'photos_no' : 'photos_yes')
    if (put('layout', ai.layout)) got.push(ai.layout === 'no' ? 'layout_no' : 'layout_yes')
    for (const k of ['build', 'design', 'budget', 'when']) if (put(k, ai[k])) got.push(k)
    // A new time replaces the old one.
    if (ai.call_time && ai.call_time !== known(sent, 'call_time')) {
      for (const k of ['call_time=', 'ALERT:call_request_time']) { const i = sent.findIndex((s) => s.startsWith(k)); if (i >= 0) sent.splice(i, 1) }
      put('call_time', ai.call_time); newTime = true
    }
    if (ai.showroom && ai.showroom !== known(sent, 'showroom')) {
      const i = sent.findIndex((s) => s.startsWith('showroom='))
      if (i >= 0) sent.splice(i, 1)
      put('showroom', ai.showroom); got.push('showroom_' + ai.showroom)
    }
    if (put('address', ai.address)) { got.push('address'); out.patch.address = ai.address.trim() }
    if (ai.choice && ai.choice !== known(sent, 'choice') && (ai.choice !== 'no' || !has('choice'))) {
      // They may say no first and ask for a call later.
      const i = sent.findIndex((s) => s.startsWith('choice='))
      if (i >= 0) sent.splice(i, 1)
      put('choice', ai.choice); got.push('choice_' + ai.choice); wants = ai.choice !== 'no'
    }
    if (out.patch.phone || out.patch.name) got.push('contact')
    // Sending a number without being asked means we may call it.
    if (!back && out.patch.phone && !has('choice')) put('choice', 'call')
    // They answered our question some other way ("not sure", "ikaw bahala"): move on.
    if (!got.length && ai.answered && EVER_ASKED.includes(asked) && !has(asked)) { put(asked, 'not sure'); got.push(['design', 'budget'].includes(asked) ? asked : 'other') }

    if (ai.planning === 'no') {
      sent.push('later')
      say('SOFT', NOT_YET)
      out.patch.step = 'done'
      return finish()
    }
    if (ai.kind === 'declined' || ai.kind === 'later') {
      const again = sent.includes(ai.kind)
      sent.push(ai.kind)
      const link = ai.kind === 'declined' ? 'link:price' : 'link:catalogue'
      say('SOFT', again ? SOFT.again : SOFT[sent.includes(link) ? ai.kind + '_short' : ai.kind])
      if (!sent.includes(link)) sent.push(link)
      out.patch.step = 'done'
      alert('still_deciding')
      return finish()
    }
    if ((ai.kind === 'tap' || ai.tapped) && !sent.includes('link:catalogue')) sent.push('link:catalogue')
    if (ai.kind === 'tap' && !back) {
      if (isNew) say('HELLO', '')
      else if (!takeover) { out.patch.sent = sent; return out } // our question is already waiting
    } else if (ai.kind === 'person') { alert('human_needed'); sent.push('person'); say('ACK', wants && ai.choice === 'call' ? (ai.call_time ? ACK.call_time : ACK.choice_call) : ACK.person) }
    else if (ai.kind === 'question') {
      let text = ai.topic === 'timeline' ? TIMELINE(sent) : ANSWERS[ai.topic]
      if (ai.topic === 'made_where' && sent.includes('made_where')) text = ANSWERS.made_where_again
      if (ai.topic === 'made_where') sent.push('made_where')
      if (ai.topic === 'catalogue' && sent.includes('link:catalogue')) text = ANSWERS.catalogue_again
      // First time: the price ranges. Asked again: what we need to give their own range.
      if (PRICING.includes(ai.topic)) text = sent.includes('link:price') && !back ? ANSWERS.own_price : ANSWERS.price
      if (PRICING.includes(ai.topic)) sent.push('link:price')
      if (ai.topic === 'min_order') { if (sent.includes('link:price') && !back) text = ANSWERS.min_order_again; else sent.push('link:price') }
      if (ai.topic === 'catalogue') sent.push('link:catalogue')
      if (!text) text = ai.answer
      if (!text) { text = TEAM_WILL_CONFIRM; alert('team_question') }
      if (ai.topic === 'discount' || ai.topic === 'not_ours') alert('team_question')
      say('ANSWER', text)
      // They asked two things: answer both.
      const more = ai.topic2 !== ai.topic && !(PRICING.includes(ai.topic) && PRICING.includes(ai.topic2))
        && (PRICING.includes(ai.topic2) ? (sent.includes('link:price') ? ANSWERS.own_price : ANSWERS.price) : ai.topic2 === 'timeline' ? TIMELINE(sent) : ANSWERS[ai.topic2])
      if (more && more === ANSWERS.price) sent.push('link:price')
      if (more) say('ANSWER', more)
    } else if (back) {
      // Show that we remember, so they do not start again.
      const [s, p] = [known(sent, 'space'), known(sent, 'place')]
      say('HELLO', s || p ? RECAP(s, p) : '')
    } else if (got.length) {
      // Reply to what we asked, not to everything they mentioned.
      const main = (wants && got.find((g) => g.startsWith('choice_'))) || got.find((g) => g.startsWith(asked)) || got[0]
      say('ACK', (main === 'layout_no' && (known(sent, 'choice') === 'visit' || notBuilt(sent)) ? ACK.other : main === 'choice_call' && ai.call_time ? ACK.call_time : ACK[main]) || ACK.other)
    } else if (isNew) say('HELLO', '')
    else if (ai.kind === 'smalltalk') { out.patch.sent = sent; return out }
    else say('ACK', ACK.other)
  }

  if ((back || takeover) && (ai?.stage === 'quoted' || ai?.stage === 'ordered')) {
    // Someone waiting for their quotation is never sent the general price ranges (29 Dec 2026).
    if (out.send[0]?.id !== 'ANSWER' || PRICING.includes(ai.topic)) out.send = takeover ? [] : [{ id: 'HELLO', text: '' }]
    say('HANDOVER', CONTINUE)
    Object.assign(out.patch, { status: 'human', step: 'handed_over' })
    out.handover = 'returning_client'
    return finish()
  }

  // Never in a chat our team was handling: they may have agreed something with that client.
  if (!takeover && ai?.area === 'outside' && ai.place && !sent.includes('outside')) {
    sent.push('outside')
    out.patch.step = 'done'
    out.alerts = []
    out.send = [{ id: 'AREA', text: OUTSIDE(ai.place.trim()) }, { id: 'AREA', text: ANSWERS.coverage }]
    return finish()
  }

  // They want to come to our showroom: tell the team, ask for the day, and stop.
  if (ai && !wants && (ai.showroom === 'yes' || (asked === 'showroom_day' && (newTime || ai.answered)))) {
    const day = has('call_time') || asked === 'showroom_day'
    const answers = out.send.filter((m) => m.id === 'ANSWER')
    alert(sent.includes('ALERT:showroom_visit') && newTime ? 'showroom_visit_time' : 'showroom_visit')
    out.patch.step = day ? 'done' : 'showroom_day'
    if (!day) sent.push('ASK:showroom_day')
    out.send = day ? [...answers.slice(0, 1), ...END.showroom.map((text) => ({ id: 'END', text }))]
      : [answers[0] || { id: 'ACK', text: ACK.showroom_yes }, { id: 'ASK:showroom_day', text: ASK.showroom_day }]
    return finish()
  }
  if (asked === 'showroom_day' && !wants) return finish()

  // The team hears about a call or visit as soon as we have the number, not at the end of the list.
  const choice = known(sent, 'choice')
  const phone = c.phone || out.patch.phone
  // Jumbo, 31 Dec 2026: a yes to the visit gets the amount for their city in the chat, not only the link.
  const fee = feeFor(known(sent, 'place')) || feeFor(known(sent, 'address'))
  if (fee) for (const m of out.send) {
    const text = m.text === ACK.choice_visit ? `Sure. ${feeLine(fee)} You can book here: ${VISIT_LINK}`
      : m.text === ANSWERS.site_visit ? `Yes. ${feeLine(fee)} You can book here: ${VISIT_LINK}`
      : m.text === ANSWERS.visit_fee ? `${feeLine(fee)} You can book here: ${VISIT_LINK}`
      : m.text === ACK.place && choice === 'visit' && !sent.includes('fee') ? feeLine(fee) : ''
    if (text) { m.text = text; if (!sent.includes('fee')) sent.push('fee') }
  }
  // Jumbo, 27 Dec 2026: alarms for the three goals, when they ask and again with the number.
  const goal = choice === 'visit' ? 'visit_request' : choice === 'call' ? 'call_request' : null
  if (goal && phone && (goal !== 'visit_request' || has('address'))) {
    if (!sent.includes('ALERT:' + goal)) sent.push('ALERT:' + goal) // all in one message: one alarm
    alert(goal + '_ready')
  } else if (goal) alert(goal)
  // Every call is a request for call: confirm it and stop. A number they give anyway is passed on.
  if (choice === 'call' && (ai?.choice === 'call' || out.patch.phone || newTime || ['contact', 'call_time'].includes(asked))) {
    out.patch.step = 'done'
    if (!ai) return finish()
    const answers = out.send.filter((m) => m.id === 'ANSWER')
    // One email if the time came with the request, a second one if it came later.
    if (newTime && !out.alerts.length) alert('call_request_time')
    // Jumbo, 30 Dec 2026: "Call always asks for a number". Asked twice at most; if they would
    // rather not give it, we call in this chat.
    const asks = sent.filter((s) => s === 'ASK:contact').length
    const refused = asked === 'contact' && !newTime && ai.choice !== 'call' && !answers.length
    if (!phone && !refused && asks < 2) {
      sent.push('ASK:contact')
      out.patch.step = 'contact'
      out.send = [answers[0] || { id: 'ACK', text: newTime && !away ? 'Noted on the time.' : 'Sure.' }, { id: 'ASK:contact', text: ASK.phone }]
      return finish()
    }
    if (answers.length && ai.choice !== 'call' && !out.patch.phone && !newTime) return finish()
    if (!away && !has('call_time') && !sent.includes('ASK:call_time')) {
      const ok = phone ? END.call[0] : CALL_HERE
      sent.push('ASK:call_time')
      out.patch.step = 'call_time'
      out.send = answers.length ? [answers[0], { id: 'ASK:call_time', text: `${ok} ${ASK.call_time}` }] : [{ id: 'ACK', text: ok }, { id: 'ASK:call_time', text: ASK.call_time }]
      return finish()
    }
    const end = phone ? END[away || has('call_time') ? 'call_time' : 'call'] : [has('call_time') ? CALL_THEN : CALL_HERE]
    out.send = [...answers.slice(0, 3 - end.length), ...end.map((text) => ({ id: 'END', text }))]
    if (!answers.length && !/file sent/.test(sent.join())) say('END', FILES)
    return finish()
  }
  // A link they already got is not sent again.
  for (const [k, topic] of [['design', 'catalogue'], ['budget', 'price']]) {
    if (out.send[0]?.id === 'ACK' && out.send[0].text === ACK[k]) {
      if (sent.includes('link:' + topic)) out.send[0].text = k === 'budget' ? ACK.budget_short : ACK.place
      else sent.push('link:' + topic)
    }
  }

  // No to the visit: the free call is the second offer.
  if (ai?.choice === 'no' && asked === 'choice' && sent.includes('choice=no') && sent.includes('offer=visit') && !sent.includes('offer=call') && !sent.includes('person')) {
    sent.splice(sent.indexOf('choice=no'), 1)
    // Jumbo, 31 Dec 2026: before the call is offered, we ask whether they have a design or plan.
    if (planFirst(sent)) {
      sent.push('skipvisit', 'ASK:layout')
      out.patch.step = 'layout'
      out.send = [{ id: 'ACK', text: 'No problem.' }, { id: 'ASK:layout', text: ASK.layout }]
      return finish()
    }
    sent.push('offer=call', 'ASK:choice')
    out.patch.step = 'choice'
    out.send = [{ id: 'ACK', text: `No problem. ${OFFER(known(sent, 'space'))}` }, { id: 'ASK:choice', text: ASK.choice }]
    return finish()
  }

  // The next thing we still need. Each is asked twice at most.
  if (asked === 'done' && !wants && !moved) return finish()
  const c2 = { ...c, ...out.patch }
  const filled = (s) => s === 'contact' ? !!c2.phone : s === 'place' ? has('place') || has('address') : has(s)
  const details = choice === 'visit' ? ['place', 'contact', 'address', 'space'] : []
  // "Where are you located?" is followed by where their project is, as Jumbo does.
  // After a price or how it works (Jumbo, 28 Dec 2026): do they have a plan from their designer? Asked once, and not when they sent files.
  const priced = ai?.kind === 'question' && (['own_price', 'process', 'consultation'].includes(ai.topic) || (ai.topic === 'price' && (has('space') || has('place'))))
  const askPlan = priced && !out.send.some((m) => m.text.endsWith(ANSWERS.own_price)) && !has('layout') && !sent.includes('ASK:layout') && known(sent, 'photos') !== 'file sent'
  const invite = !choice && SEE_US.includes(ai?.topic) && !has('showroom') && !sent.includes('ASK:showroom')
  const near = askPlan ? ['layout'] : invite ? ['showroom'] : ['location', 'address', 'coverage'].includes(ai?.topic) ? ['place'] : READY.includes(ai?.topic) || ai?.planning === 'yes' ? ['choice'] : []
  let next = [...details, ...(sent.includes('person') ? ['choice'] : choice === 'no' ? [] : [...near, ...SLOTS])]
    .find((s) => !filled(s) && sent.filter((x) => x === 'ASK:' + s).length < 2)
  // The call would be offered next: the plan question comes first.
  const noVisit = sent.includes('skipvisit')
  if (next === 'choice' && !sent.includes('person') && (notBuilt(sent) || noVisit) && planFirst(sent)) next = 'layout'
  if (next) {
    // What we do comes with the first question (Jumbo, 29 Dec 2026: "I like it. Go").
    const first = out.send[0]
    if (next === 'place' && !choice && !hasPlan(sent) && !notBuilt(sent) && !sent.includes('offer=visit') && out.send.length === 1
      && ((isNew && first.id !== 'ANSWER') || first.text === ACK.showroom_no) && !first.text.includes('http')) {
      first.text = `${first.text} ${OFFER_VISIT}`.trim()
      sent.push('offer=visit')
    }
    // The offer goes with the first asking, in the same two messages.
    // Jumbo, 28 Dec 2026: "Site visit should be first. Architect can't do design work without layout."
    // The call comes first only with a plan in hand, or when nothing is built yet to measure.
    const offering = next === 'choice' && !sent.includes('person')
    const visit = offering && !hasPlan(sent) && !notBuilt(sent) && !sent.includes('offer=call') && !noVisit
    const kind = `offer=${visit ? 'visit' : 'call'}`
    const offer = offering && !sent.includes(kind) ? (visit ? (sent.includes('link:price') ? OFFER_VISIT_PRICE : OFFER_VISIT) : OFFER(known(sent, 'space'))) : ''
    if (offer) sent.push(kind)
    // The visit is offered once, with its own question, not already in the "Okay."
    if (sent.includes('ASK:layout') && choice !== 'visit' && out.send[0]?.text === ACK.layout_no) out.send[0].text = ACK.other
    const join = offer && out.send.length === 1 && out.send[0].id === 'ACK' && !out.send[0].text.includes('http')
    const recap = join && visit && [ACK.place, ACK.other].includes(out.send[0].text) ? SUMMARY(sent) : ''
    if (recap) out.send[0].text = recap
    if (join) out.send[0].text += ' ' + offer
    sent.push('ASK:' + next)
    out.patch.step = next
    say('ASK:' + next, (offer && !join ? offer + ' ' : '') + ASK[next === 'contact' && c2.name ? 'phone' : next === 'choice' && sent.includes('person') ? 'person' : visit ? 'visit' : next])
  } else {
    const end = (choice === 'call' && !c2.phone ? null : choice === 'no' && sent.includes('person') ? END.person
      : END[choice === 'call' && has('call_time') ? 'call_time' : choice]) || (sent.includes('person') ? END.person : END.no)
    const keep = out.send[0]?.id === 'ACK' && ([ACK.budget, ACK.budget_short, ACK.design].includes(out.send[0].text) || out.send[0].text.includes('The site visit in '))
    if (out.send[0]?.id === 'ACK' && !keep) { out.send = []; say('END', end[0]) }
    say('END', end[1])
    if (keep) say('END', 'Thank you.')
    else if (['call', 'visit'].includes(choice) && c2.phone && out.send.length < 3 && !/file sent/.test(sent.join())) say('END', FILES)
    out.patch.step = 'done'
    if (!sent.includes('person')) alert('info_complete')
  }
  out.send = out.send.map((m) => ({ ...m, text: m.text.trim() }))
  return finish()
}

// Quiet for 3 hours: one message, once per client. The visit first; the free call if we already
// asked about a visit, they have a plan, or nothing is built yet.
export const FOLLOW_VISIT = 'Hi, this is Jan from Berco. Would you like us to visit and measure your space?'
export function followUp(c) {
  const sent = c.sent || []
  if (c.status !== 'bot' || !['space', 'place', 'photos', 'layout', 'build', 'design', 'budget', 'choice', 'showroom'].includes(c.step)) return null
  if (sent.some((s) => /^(outside|declined|later|person|FOLLOWUP|choice=|showroom=yes)/.test(s))) return null
  const call = hasPlan(sent) || notBuilt(sent) || (c.step === 'choice' && sent.includes('offer=visit'))
  if (call && sent.includes('offer=call')) return null
  if (call && planFirst(sent)) {
    const text = `Hi, this is Jan from Berco. ${ASK.layout}`
    return { text, patch: { step: 'layout', last_bot: text, sent: [...sent, 'FOLLOWUP', ...(notBuilt(sent) ? ['skipvisit'] : []), 'ASK:layout'] } }
  }
  const text = call ? `Hi, this is Jan from Berco. ${OFFER(known(sent, 'space'))} ${ASK.choice}` : FOLLOW_VISIT
  return { text, patch: { step: 'choice', last_bot: text, sent: [...sent, 'FOLLOWUP', `offer=${call ? 'call' : 'visit'}`, 'ASK:choice'] } }
}
// Still quiet the next day: one last message (Jumbo, 31 Dec 2026: "Simpler is good. Then once they
// reply the conversations towards goals can begin again"). Facebook stops us 24 hours after their
// last message (ManyChat error 3011), so it goes 20 to 23 hours after. Late-night chats: at 5 pm.
export const NEXT_DAY = 'Good day, this is Jan from Berco. Are you still planning your cabinets?'
export const NOT_YET = 'No problem. You can message us here anytime.'
export function nextDay(c) {
  const sent = c.sent || []
  if (c.status !== 'bot' || !c.step || ['done', 'handed_over', 'planning'].includes(c.step)) return null
  if (sent.some((s) => /^(outside|declined|later|person|NEXTDAY|choice=|showroom=yes)/.test(s))) return null
  return { text: NEXT_DAY, patch: { step: 'planning', last_bot: NEXT_DAY, sent: [...sent, 'NEXTDAY'] } }
}
export function nextDayDue(theirs, now = Date.now()) {
  const HOUR = 3_600_000
  const age = now - theirs
  if (!daytime(now) || age >= 23 * HOUR) return false
  if (age >= 20 * HOUR) return true
  const hour = new Date(now + 8 * HOUR).getUTCHours()
  return hour === 17 && age >= 14 * HOUR && !daytime(theirs + 20 * HOUR)
}
// Their answer to "Are you still planning your cabinets?" when it is only a yes or a no.
const PLANNING_YES = /^\W*(yes|yep|yeah|yup|oo|opo|ok(ay)?|sure|still|of course)(\W+(po|we|i|are|am|still|planning|naman|pa|please|sure|yes))*\W*$/i
const PLANNING_NO = /^\W*(no|nope|not?|hindi|di|wala)(\W+(po|na|pa|yet|now|thanks?|thank|you|anymore|muna|for|at|the|moment|right))*\W*$/i
export const stillPlanning = (text, ai, asked) => {
  if (!String(asked || '').endsWith(NEXT_DAY)) return ai
  if (PLANNING_YES.test(text)) return { ...ai, kind: 'info', topic: 'none', topic2: 'none', answered: true, choice: '', showroom: '', planning: 'yes' }
  if (PLANNING_NO.test(text) || ['later', 'declined'].includes(ai.kind)) return { ...ai, kind: 'later', choice: '', planning: 'no' }
  return ai
}
// 9am to 6pm in the Philippines.
export const daytime = (now = Date.now()) => { const h = new Date(now + 8 * 3_600_000).getUTCHours(); return h >= 9 && h < 18 }

export const SYSTEM = `You read messages sent to Berco on Facebook Messenger. Berco makes custom cabinets in the Philippines. Clients write English, Tagalog, Cebuano or a mix. Read the latest message and fill in the fields. You never write the reply, only a short answer when topic is other.

FACT SHEET
${FACTS}

kind, pick one:
- question: asks anything about Berco, our products, prices or how we work, even if they also give details. A single word like "price" or "magkano" is a question. "Hm" always means "how much" in the Philippines: it is a price question, also in "hm are your cabinets", "hm po" and "hm kitchen".
- person: asks to talk to a person (only asking whether this is a bot or a real person is a question), or to be called now.
- complaint: a problem with an order they already placed.
- existing_quote: asks about a quotation Berco already sent them, or is waiting for a design or quotation our team is preparing ("any updates on the design and quotation?").
- declined: does not want to pay for a visit, finds us too far or too expensive, or says no thanks to us. Saying no only to a phone call is info.
- later: not ready yet and will come back: will let us know, still talking to family or a contractor, still thinking. Being in the planning stage while answering our question is info.
- info: tells us something: what they want made, where, when, their details, or a reply to our question.
- smalltalk: only a greeting, thanks, ok or an emoji, and not a reply to our question.

topic, when kind is question: price (how much are the cabinets, price list), own_price (an estimate or quotation for their own project), min_order (is there a minimum order, size or amount, or do we accept small projects), discount (discount, promo, installment), process (how it works, how to order, what the steps are), services (a yes or no question on whether we plan, design, measure, deliver or install, like "do you plan and install?"; if they name a place it is coverage), timeline (how long it takes), quote_time (when they will get the quotation or design, how long a quotation takes), materials, other_materials (they do not want plywood, or ask what else there is), made_where, catalogue, warranty, showroom (do you have a showroom; wanting to see our products or designs is catalogue), address (the exact address, or how to get there), location (where Berco is), coverage (do you serve my area, or do you have a branch in a place they name), hardware_only (hardware or accessories without cabinets), finished_projects, site_visit (do you visit, can you visit), visit_fee (how much is the site visit), are_you_bot (is this a bot, an AI, an automatic reply or a real person), why_ask (why we need their name, number or address), consultation, custom (do you make custom cabinets), available (still available, do you accept new projects), hours (are you open today or on a date, what time do you open or close), not_ours (asks us for awnings, windows, doors, renovation work or anything that is not cabinets or interiors), other. Otherwise none.

What the client told us, in short plain English, only if they said it in the latest message. Leave empty if they did not:
- space: the room or item (Kitchen, Closet, Whole house, Corner pull-out, Drawer organiser). Fill it even inside a question: "magkano kitchen cabinet" gives Kitchen.
- place: city, town or province of the project.
- area: about the place of their project, only if they name it in the latest message. served if it is in Metro Manila, Bataan, Batangas, Bulacan, Cavite, Laguna, Pampanga, Quezon province, Rizal, Zambales or Cebu. outside if it is clearly in any other province or city of the Philippines, or abroad (Davao, Cagayan de Oro, Bicol, Bohol, Baguio, Tarlac, Nueva Ecija and Iloilo are outside). unsure if the name exists in more than one province or you do not know it. Leave empty if they name no place. Asking where we are is not a place.
- photos: yes if they have photos of the space, no if they do not. Only when they say so.
- layout: yes if they have a layout, plan or drawing, no if they do not. Only when they say so. "No" or "yes" alone answers only the question the assistant last asked.
- build: new construction or renovation, as they said it. Just bought a lot, or the house is still being planned or built, is new construction.
- design: the style, colour or finish they want.
- budget: the amount or range they can spend, copied as written.
- when: when they need it finished, or their timing ("March", "as soon as possible", "still under construction"). Not a question about how long we take.
- address: the street, building, subdivision or barangay, or whatever they give when the assistant asked for the complete address. A city alone goes in place.
- choice: visit if they want us to visit or measure their place, consult if they ask for the architect or a free consultation, call if they want a phone call or a call in Messenger ("Call me in Messenger"), or say yes when the assistant asked if we may call. Say visit when they say yes to scheduling a visit. no if they say no to a call or a visit. Only asking what a visit costs or how it works is not a choice.
- showroom: yes if they want to come to our showroom or office, or say yes when the assistant asked if they would like to visit our showroom. no if they say no to that. Coming to us is never choice visit. Only asking where it is or if we have one is empty.
- call_time: when they are free for a call or visit, or the day they want to come to our showroom, in their own short words ("tomorrow", "after 5 pm", "now", "anytime"). Not when the project should be finished.
- name, phone: copied as written.
topic2: only when the latest message asks about a second topic, that topic. Otherwise none.

stage: from the whole chat. ordered if they already paid or ordered, quoted if our team already sent them a quotation or a price for their project, talking if they told us about a project before, otherwise new.
answered: true if the latest message replies to the question the assistant last asked, in any way, including "not sure", "no" or "wala pa".

If the chat is marked RETURNING, also fill space, place, address, photos, layout, build, design, budget, name and phone from the earlier messages, using the latest thing the client said. Never fill when, choice or call_time from earlier messages.

answer: only when topic is other. One short sentence in English from the fact sheet. No greeting, no question, no price, no dash. If the fact sheet does not say it, leave it empty.`

const str = { type: 'string' }
const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['kind', 'topic', 'topic2', 'space', 'place', 'area', 'address', 'photos', 'layout', 'build', 'design', 'budget', 'when', 'choice', 'showroom', 'call_time', 'name', 'phone', 'stage', 'answered', 'answer'],
  properties: {
    kind: { type: 'string', enum: ['question', 'person', 'complaint', 'existing_quote', 'declined', 'later', 'info', 'smalltalk'] },
    topic: { type: 'string', enum: [...Object.keys(ANSWERS).filter((k) => !k.endsWith('_again')), 'other', 'none'] },
    topic2: { type: 'string', enum: [...Object.keys(ANSWERS).filter((k) => !k.endsWith('_again')), 'none'] },
    space: str, place: str, area: { type: 'string', enum: ['served', 'outside', 'unsure', ''] }, address: str, build: str, design: str, budget: str, photos: { type: 'string', enum: ['yes', 'no', ''] }, layout: { type: 'string', enum: ['yes', 'no', ''] }, when: str,
    choice: { type: 'string', enum: ['visit', 'call', 'consult', 'no', ''] }, showroom: { type: 'string', enum: ['yes', 'no', ''] }, call_time: str, name: str, phone: str, stage: { type: 'string', enum: ['new', 'talking', 'quoted', 'ordered'] }, answered: { type: 'boolean' }, answer: str,
  },
}
// If Claude cannot be reached the client still gets a person, never silence.
const FALLBACK = { kind: 'person', topic: 'none', topic2: 'none', space: '', place: '', address: '', photos: '', layout: '', build: '', design: '', budget: '', when: '', choice: '', call_time: '', name: '', phone: '', stage: 'new', answered: false, answer: '' }

let client
const QUOTE_TIME = /\b(when|how (long|soon|fast|many days)|kailan|kelan|gaano katagal|ilang (araw|days))\b.{0,60}\b(quotation|quote|qoutation|estimate)\b/i
export const quoteTime = (text, ai) => QUOTE_TIME.test(text) && ai.kind === 'question' && ['timeline', 'own_price', 'process', 'other', 'none'].includes(ai.topic) ? { ...ai, topic: 'quote_time', answer: '' } : ai
// "Hm po site visit?" asks what it costs. It is not a request yet.
export const visitFee = (text, ai) => ai.topic === 'site_visit' && /\b(hm|how much|mgkno|magkano|fee|bayad|free|libre)\b/i.test(text) ? { ...ai, topic: 'visit_fee', choice: ai.choice === 'visit' ? '' : ai.choice } : ai

// "Ayaw ko ng plywood" (first client, 27 Dec 2026): a chance to offer the other materials.
export const noPlywood = (text, ai) => /\b(ayaw|ayoko|don'?t (want|like)|not|no|hindi|except|aside from|other than|bukod|maliban)\b[^.?!]{0,25}\bply ?wood/i.test(text) && ['info', 'question', 'smalltalk'].includes(ai.kind)
  ? { ...ai, kind: 'question', topic: 'other_materials' } : ai

// Short messages the reading got wrong on 28 Dec 2026: "Located", "please send a catalogue"
// (the second time) and "I want to see first your product".
// "Ok" after "May we call you?" is a yes, not small talk. A fixed rule, never left to the reading.
const YES = /^\W*(ok(ay|ie)?|k|yes|yep|yeah|yup|sure|go|sige|cge|oo|opo|please)(\W+(po|please|sure|sige|yes|go|ok(ay)?|thanks?|thank you))*\W*$/i
export const saidYes = (text, ai, asked) => {
  const last = String(asked || '')
  // "Yes" to our showroom means they come to us, not that we go to them.
  if (last.endsWith(ASK.showroom) && !ai.showroom && (ai.choice === 'visit' || (YES.test(text) && ['info', 'smalltalk'].includes(ai.kind)))) return { ...ai, kind: 'info', answered: true, choice: '', showroom: 'yes' }
  if (ai.choice || !['info', 'smalltalk'].includes(ai.kind) || !YES.test(text)) return ai
  const choice = last.endsWith(ASK.visit) || last.endsWith(FOLLOW_VISIT.split('Berco. ')[1]) ? 'visit' : last.endsWith(ASK.choice) || last.endsWith(ASK.person) ? 'call' : ''
  return choice ? { ...ai, kind: 'info', answered: true, choice } : ai
}
export const shortAsks = (text, ai) => {
  if (!['info', 'smalltalk', 'question'].includes(ai.kind) || ai.space || ai.place) return ai
  const as = (topic) => ({ ...ai, kind: 'question', topic, topic2: 'none', answer: '' })
  if (/^\s*(loc|located|locate|location|lokasyon)( po| nyo| ninyo)*\W*$/i.test(text)) return as('location')
  const weak = ai.kind !== 'question' || ['none', 'other', 'showroom'].includes(ai.topic)
  if (!weak || /show ?room|in person|visit|\b(seen|saw|already|nakita|thanks?|thank you)\b/i.test(text)) return ai
  if (/^\W*catalog(ue)?s?( po| please)*\W*$/i.test(text) || /\b(send|see|view|get|have|share|need|want|give|link|copy|pa ?send|pahingi|patingin|how|where)\b[^.!]{0,35}\bcatalog/i.test(text)) return as('catalogue')
  if (/\b(see|view|show|look at)\b[^.?!]{0,20}\b(your|ur|the) (products?|designs?|samples?)\b/i.test(text)) return as('catalogue')
  return ai
}

// The button on the PLAN and GUIDE comment replies. ManyChat sends the link, we ask the next question.
const TAP = /(^|\n)\s*view (the |our )?catalogue\W*$/i
// An automatic answer normally means nothing is left to say. After the button it is only the link,
// so we still ask our question (Manny's chat, 27 Dec 2026: he tapped and Jan stayed quiet).
export const alreadyAnswered = (who, text) => who === 'answered' && !TAP.test(text)
// ManyChat answers FITOUT only as a comment. Typed in Messenger, we send the catalogues ourselves.
export const catalogueTap = (text, ai) => /^\s*fit-?\s?out\W*$/i.test(text) ? { ...ai, kind: 'question', topic: 'catalogue', topic2: 'none' } : TAP.test(text) ? { ...ai, kind: 'tap', topic: 'none', topic2: 'none', answered: false } : ai

// "kitchen" and the button in the same second (29 Dec 2026: two clients got no reply). What they typed is what we answer.
export const typed = (text) => {
  const lines = String(text).split('\n')
  const own = lines.filter((l) => l.trim() && !TAP.test(l))
  return { text: own.length ? own.join('\n') : text, tapped: own.length > 0 && own.length < lines.filter((l) => l.trim()).length }
}
export async function read(raw, history = [], opts = {}) {
  const { text, tapped } = typed(raw)
  const ai = await readTyped(text, history, opts)
  return tapped ? { ...ai, tapped } : ai
}
async function readTyped(text, history, { back = false } = {}) {
  client ||= new Anthropic({ timeout: 12_000, maxRetries: 1 })
  const chat = history.slice(back ? -40 : -8).map((h) => `${h.at ? h.at.slice(0, 10) + ' ' : ''}${h.who === 'client' ? 'Client' : 'Assistant'}: ${String(h.text).slice(0, 300)}`).join('\n')
  try {
    const res = await client.messages.parse({
      model: MODEL, max_tokens: 1500,
      output_config: { effort: 'low', format: jsonSchemaOutputFormat(SCHEMA) },
      system: [{ type: 'text', text: SYSTEM + awayFact(), cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: `${back ? 'RETURNING\n' : ''}Chat so far:\n${chat || '(none)'}\n\nLatest message: ${String(text).slice(0, 2000)}` }],
    })
    if (res.stop_reason !== 'end_turn' || !res.parsed_output) return catalogueTap(text, FALLBACK)
    const ai = { ...res.parsed_output }
    if (ai.answer && (!safeAnswer(ai.answer) || safeReply(ai.answer, { script: ANSWER_ONLY, asked: text }))) ai.answer = ''
    return catalogueTap(text, stillPlanning(text, saidYes(text, asksAway(text, shortAsks(text, noPlywood(text, visitFee(text, quoteTime(text, fixPrice(text, ai)))))), history.findLast((h) => h.who !== 'client')?.text), history.findLast((h) => h.who !== 'client')?.text))
  } catch { return catalogueTap(text, FALLBACK) }
}
