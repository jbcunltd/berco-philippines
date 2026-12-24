// Berco Messenger assistant: the approved script, FINAL v3.5 (24 Dec 2026).
// Source of truth: Berco Folder/2 - Strategy & Plans/berco-ai-assistant-script-draft.md
// Every line a customer reads is here, word for word. Change it there first, then here,
// and run the antislop-critic agent on the change before it ships.

export const AREAS = {
  metro_manila: 'Metro Manila',
  near_metro_manila: 'Near Metro Manila',
  cebu_core: 'Cebu City/Mandaue',
  cebu_other: 'Other Cebu area',
  davao: 'Davao',
  cdo: 'Cagayan de Oro',
  other: 'Other area',
}

// Which fee line an area gets. cebu_island (Bantayan, Camotes, Malapascua and other
// boat towns) is never a button; it only comes from a typed city and takes the
// confirm-first line, case by case, until Jumbo confirms the list.
export function feeBand(area) {
  if (area === 'metro_manila' || area === 'cebu_core') return 'flat'
  if (area === 'cebu_other') return 'range'
  return 'confirm'
}
export const flatPlace = (area) => (area === 'cebu_core' ? 'Cebu City and Mandaue' : 'Metro Manila')

const qr = (title, payload) => ({ title, payload })

export const M1 = {
  text: "Hi! Thanks for messaging Berco. I'm the automated assistant here. What are you planning for your home?",
  quick: [qr('Kitchen', 'P_KITCHEN'), qr('Closet', 'P_CLOSET'), qr('Something else', 'P_OTHER'), qr('I have a quote', 'P_QUOTE')],
}
// The disclosure on its own, for a first message that goes straight to a person
// (a complaint or an existing quote). The bot must always say it is automated.
export const HELLO = "Hi! Thanks for messaging Berco. I'm the automated assistant here."
// Before a complaint: no exclamation mark ahead of "Sorry to hear that".
export const HELLO_CALM = "Hi, thanks for messaging Berco. I'm the automated assistant here."

export const M1B = { text: 'Which part of the house is it for?' }

export const M1L = {
  text: 'Where is your project located?',
  quick: Object.entries(AREAS).map(([k, v]) => qr(v, 'A_' + k.toUpperCase())),
}

export const M6O = (typedCity) => ({
  text: 'Thanks! Our team will check if we can serve your area and reply to you here. ' +
    (typedCity ? 'Can you send a photo or plan of the space?' : 'Which city or town is the project in?'),
})

export const M1C = {
  text: 'Do you already have a plan for the space, or would you like us to design it for you?',
  quick: [qr('I have a plan', 'C_PLAN'), qr('Design it for me', 'C_DESIGN')],
}

function feeOffer(area) {
  const b = feeBand(area)
  if (b === 'flat') return `A site visit is ₱1,000 in ${flatPlace(area)}, taken off your order. Would you like to book one?`
  if (b === 'range') return "We'll confirm the exact visit fee before we book. A site visit in your area is ₱1,500 to ₱2,500, depending on the distance. Would you like to book one?"
  return "We'll confirm the site visit fee for your area before we book. Would you like to book one?"
}
const M2_QUICK = [qr('Book a site visit', 'B_VISIT'), qr('Ask our architect', 'B_ARCH'), qr('Request a call', 'B_CALL'), qr('Ask a question', 'B_ASK')]

export const M2D = (area) => ({
  text: "Got it! Here's how it works:\n1. We visit and measure your space.\n2. You get your first 3D design and, within 7 working days, your quote.\n" +
    'You can see our price ranges here: bercohome.com/prices\n' + feeOffer(area),
  quick: M2_QUICK,
})
export const M2P = (area) => ({
  text: "Great, that helps. Here's how it works:\n1. We visit, measure, and check your plan against your space.\n2. You get your 3D design and, within 7 working days, your quote.\n" +
    'You can see our price ranges here: bercohome.com/prices\n' + feeOffer(area),
  quick: M2_QUICK,
})

const DETAILS_Q = 'Can you send your name, mobile number, email, and the address of the project?'
// Sent once when some details are missing. missing: e.g. 'email and address'.
// No "Thank you!" here: the closing line after it already opens with one.
export const MISSING = (missing) => ({ text: `Can you also send your ${missing}?` })
export const M3S = (planPath) => ({
  text: 'Sure! ' + (planPath ? 'If you have a photo of your plan, you can send it here too. ' : '') + DETAILS_Q,
})

export const M3 = (area) => {
  const b = feeBand(area)
  const fee = b === 'flat'
    ? `Our site visit is ₱1,000 in ${flatPlace(area)}, taken off your order.`
    : b === 'range'
      ? "Our site visit in your area is ₱1,500 to ₱2,500, depending on the distance, and we'll confirm the exact visit fee before we book."
      : "We'll confirm the site visit fee for your area before we book."
  return { text: `You get a site measurement and the first 3D design of your space. ${fee} ${DETAILS_Q}` }
}

// The last line before a person takes over, so it confirms and asks nothing (Jumbo, 25 Dec 2026:
// the old closing question went unanswered). He calls or messages the client from here.
export const M3B = (area) => ({
  text: feeBand(area) === 'flat'
    ? 'Thank you! We have your site visit request. Our team will review this chat and confirm your visit with you by call or message.'
    : 'Thank you! We have your site visit request. Our team will review this chat and send you the visit fee for your address by call or message, so you can decide before we confirm.',
})

// Phone only (Jumbo, 25 Dec 2026: "Consultation should only be by phone so we ask for name and mobile number").
export const M4 = { text: 'Our architect offers a free consultation by phone. Can you send your name and mobile number?' }
// A call from the team: the third booking (Jumbo, 25 Dec 2026: "Books request for a call, architect
// consultations and sv"). Also where anything that needs a person goes: a price for their own
// project, a discount, a date.
export const CALLQ = { text: 'Our team can call you. Can you send your name and mobile number?' }
export const M4A = { text: 'Thank you! Our team will contact you to set a time for the call.' }

// Added after v3.5 (the script gave no reply to the [Ask a question] tap). Passed the
// antislop-critic and approved 24 Dec 2026 (Jumbo: "Approve it yourself").
export const ASK = { text: 'Sure, what would you like to know?' }

export const M5 = {
  text: 'Would you like us to visit and measure, or talk to our architect first?',
  quick: [qr('Book a site visit', 'B_VISIT'), qr('Ask our architect', 'B_ARCH'), qr('Request a call', 'B_CALL')],
}

export const M6 = ({ hasPhone, quote }) => ({
  text: 'Okay, someone from our team will reply to you here. ' +
    (!hasPhone ? 'Can we have your mobile number in case we need to call?'
      : quote ? 'What name is on your quote?'
        : 'Can you send a photo or plan of the space while you wait?'),
})

export const M6C = ({ hasName, hasPhone }) => {
  const ask = !hasName && !hasPhone ? 'Can we have your name and mobile number so we can look into it?'
    : !hasName ? 'Can we have your name so we can look into it?'
      : !hasPhone ? 'Can we have your mobile number so we can look into it?'
        : 'Can you send a photo of the problem?'
  return { text: 'Sorry to hear that. Someone from our team will reply to you here. ' + ask }
}
