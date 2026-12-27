// Verify runs only. Loaded into the local server by scripts/verify/site.mjs (NODE_OPTIONS=--import).
// Email (Resend) is replaced by a stand-in that prints what would have been sent. Payment and Meta
// calls are refused outright. Nothing leaves this machine. Never deployed: nothing in the app imports it.
const real = globalThis.fetch;
globalThis.fetch = async (u, o = {}) => {
  const url = String(u && u.url ? u.url : u);
  if (url.includes('api.resend.com')) { let b = {}; try { b = JSON.parse(o.body); } catch {} console.log('VERIFY-MAIL ' + JSON.stringify({ to: [].concat(b.to || []), from: b.from, subject: b.subject, reply_to: b.reply_to || null })); return Response.json({ id: 'verify' }); }
  if (/paymaya\.com|graph\.facebook\.com|api\.manychat\.com/.test(url)) throw new Error('verify stand-in: refused ' + url.split('?')[0]);
  return real(u, o);
};
