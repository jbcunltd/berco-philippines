// Berco's own checks, run by scripts/verify/site.mjs after the page and link checks.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// The site visit fee list. The SAME file is lib/visit-places.json in the jbcunltdcorp repo, which takes the payment.
// A fee change goes in both files and the sheet tab "Berco Site Visit Fees", then this value changes in BOTH repos.
const FEES_SHA256 = '1206b65b17919dbf4cc806fef0e80d4b436a38384d93c7e5f0d153e3dd678bad';

export default async function extra({ req, ok, mails, ROOT }) {
  const sha = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'app/site-visit/visit-places.json'))).digest('hex');
  ok(sha === FEES_SHA256, 'site visit fee list is the agreed one (same as the payment site)', sha);
  let r = await req('GET', '/site-visit');
  for (const want of ['Site visit', 'Which province?']) ok(r.status === 200 && r.text.includes(want), `site visit page shows: ${want}`, r.status);
  ok(/berco\.jbcunltdcorp\.com\/pay\/visit|visit-places|Metro Manila/.test(r.html), 'site visit page carries the picker');

  // The inquiry form. Email goes to the stand-in, so nothing is sent.
  const good = { name: 'Test Inquiry', email: 'verify@example.com', phone: '0917 123 4567', location: 'Makati', plan: 'Kitchen', budget: '₱300,000 to ₱600,000', when: 'Within 3 months', message: 'Verify run. Not a real inquiry.' };
  const before = mails().length;
  r = await req('POST', '/api/inquiry', { json: { ...good, name: '', phone: '12', plan: 'Spaceship', budget: '', when: '' } });
  const e = (r.json() || {}).errors || {};
  ok(r.status === 422 && e.name && e.phone && e.plan && e.budget && e.when, 'inquiry form refuses a bad submission and says which fields', `${r.status} ${Object.keys(e)}`);
  r = await req('POST', '/api/inquiry', { json: { ...good, email: 'not-an-email' } });
  ok(r.status === 422 && (r.json() || {}).errors?.email, 'inquiry form refuses a mistyped email', r.status);
  r = await req('POST', '/api/inquiry', { json: { ...good, company: 'bot filled this' } });
  ok(r.status === 200 && mails().length === before, 'a bot that fills the hidden field is dropped, no email', `${r.status}, ${mails().length - before} emails`);
  r = await req('POST', '/api/inquiry', { json: { ...good, email: '' } });
  ok(r.status === 200 && (r.json() || {}).ok === true, 'inquiry without an email is accepted (mobile is enough)', r.status);
  r = await req('POST', '/api/inquiry', { json: good });
  const sent = mails().slice(before);
  ok(r.status === 200 && (r.json() || {}).ok === true && sent.length === 2, 'two good inquiries give two emails', `${r.status}, ${sent.length} emails`);
  ok(sent.every((m) => m.to.join() === 'sales@bercohome.com') && sent[1]?.subject === 'Inquiry: Kitchen, ₱300,000 to ₱600,000, Within 3 months, Test Inquiry' && sent[1]?.reply_to === good.email, 'inquiry email goes to sales@bercohome.com with plan, budget, timeline and name', JSON.stringify(sent[1]));
}
