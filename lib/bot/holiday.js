// The holiday dates. Next holiday: change the two lines below. The wording is in away.js.
export const BACK_AT = Date.parse('2027-01-04T00:00:00+08:00')
export const BACK_DAY = 'January 4'
export const isAway = (now = Date.now()) => now < BACK_AT

// For questions answered from the fact sheet.
export const awayFact = (now = Date.now()) => isAway(now) ? `\n\nHOLIDAY\n- Our team is on holiday and resumes work on ${BACK_DAY}, 2027. Site visits and showroom visits can only be scheduled from that day.` : ''

// "Are you on holiday?", "Is the architect available this week?" (Jumbo, 30 Dec 2026: "just make it
// part of Jan's responses if anyone asks"). A fixed rule, never left to the reading.
const ASKS = /\b(holidays?|vacation|day ?off|bakasyon|babalik|balik|resume)\b|\b(when|kailan|kelan)\b.{0,40}\b(back|available|call)\b|\barchitect.{0,40}\b(available|today|tomorrow|this week|now|there|back)\b|\bavailable\b.{0,30}\barchitect/i
export const asksAway = (text, ai, now = Date.now()) => isAway(now) && !ai.choice && ASKS.test(text)
  && ['question', 'info', 'smalltalk'].includes(ai.kind) && ['none', 'other', 'available', 'hours', 'consultation'].includes(ai.topic)
  ? { ...ai, kind: 'question', topic: 'other', topic2: 'none', answer: `Our team resumes work on ${BACK_DAY}.` } : ai
