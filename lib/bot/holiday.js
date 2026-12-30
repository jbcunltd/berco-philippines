// The holiday dates. Next holiday: change the two lines below. The wording is in away.js.
export const BACK_AT = Date.parse('2027-01-04T00:00:00+08:00')
export const BACK_DAY = 'January 4'
export const isAway = (now = Date.now()) => now < BACK_AT

// For questions answered from the fact sheet.
export const awayFact = (now = Date.now()) => isAway(now) ? `\n\nHOLIDAY\n- Our team is on holiday and resumes work on ${BACK_DAY}, 2027. Site visits and showroom visits can only be scheduled from that day.` : ''
