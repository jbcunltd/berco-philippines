// Verify this site on a local build: every page in the sitemap, every internal link and file,
// then this site's own checks in scripts/verify/extra.mjs if that file exists.
// Email is replaced by scripts/verify/standin.mjs. Nothing is sent, nothing is paid.
//   node scripts/verify/site.mjs
// Always builds first. Ends with "N checks, N passed, 0 failed". Any failure exits 1.
// The same file sits in every JBC site repo. Per-site settings are in scripts/verify/site.json.
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const CFG = JSON.parse(fs.readFileSync(path.join(HERE, 'site.json'), 'utf8'));
const { host: HOST, port: PORT } = CFG;

let pass = 0, fail = 0;
export const ok = (cond, name, got = '') => { if (cond) pass++; else { fail++; console.log(`FAIL  ${name}${got ? '  -> ' + String(got).slice(0, 300) : ''}`); } return !!cond; };
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;|&#160;/g, ' ');
const visible = (html) => decode(html.replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

// opts: { form: {...} } posts a form, { json: {...} } posts JSON, { headers } adds headers.
export const req = (method, p, opts = {}) => new Promise((res, rej) => {
  const body = opts.form ? new URLSearchParams(opts.form).toString() : opts.json ? JSON.stringify(opts.json) : null;
  const type = opts.form ? 'application/x-www-form-urlencoded' : 'application/json';
  const r = http.request({ host: '127.0.0.1', port: PORT, path: p, method, headers: { Host: HOST, ...(body ? { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) } : {}), ...(opts.headers || {}) } }, (x) => {
    const chunks = []; x.on('data', (c) => chunks.push(c)); x.on('end', () => { const html = Buffer.concat(chunks).toString('utf8'); res({ status: x.statusCode, loc: x.headers.location || '', type: x.headers['content-type'] || '', html, text: visible(html), json: () => { try { return JSON.parse(html); } catch { return null; } } }); });
  });
  r.on('error', rej); if (body) r.write(body); r.end();
});
// Follows redirects that stay on this site. A redirect to another site counts as resolved.
const settle = async (p) => { let cur = p; for (let i = 0; i < 6; i++) { const r = await req('GET', cur); if (r.status < 300 || r.status >= 400) return r.status; const u = new URL(r.loc, `https://${HOST}`); if (!sameSite(u.host)) return 200; cur = u.pathname + u.search; } return 310; };
const bare = (h) => h.replace(/^www\./, '');
const sameSite = (h) => bare(h) === bare(HOST);
const pool = async (items, n, fn) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const it = items[i++]; await fn(it); } })); };

// --- build and start ---
// The project's own Next only. npx would fetch a different version from the network when node_modules is missing.
const NEXT = path.join(ROOT, 'node_modules/.bin/next');
if (!fs.existsSync(NEXT)) { console.log('FAIL  node_modules is missing. Run: npm ci'); process.exit(1); }
const built = spawnSync(NEXT, ['build'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, ...(CFG.buildEnv || {}) } });
if (built.status !== 0) { console.log('FAIL  build'); process.exit(1); }
const log = [];
const srv = spawn(NEXT, ['start', '-p', String(PORT)], { cwd: ROOT, env: { ...process.env, ...(CFG.buildEnv || {}), NODE_OPTIONS: `--import ${pathToFileURL(path.join(HERE, 'standin.mjs')).href}`, RESEND_API_KEY: 'verify-only-not-a-real-key', ...(CFG.env || {}) } });
for (const s of [srv.stdout, srv.stderr]) s.on('data', (c) => log.push(...String(c).split('\n')));
const stop = () => { try { srv.kill(); } catch {} };
process.on('exit', stop);
export const mails = () => log.filter((l) => l.startsWith('VERIFY-MAIL ')).map((l) => JSON.parse(l.slice(12)));
for (let i = 0; ; i++) { try { await req('GET', '/robots.txt'); break; } catch { if (i > 120) { console.log('FAIL  server did not start\n' + log.join('\n')); process.exit(1); } await new Promise((r) => setTimeout(r, 250)); } }

// --- 1. every page in the sitemap ---
const sm = await req('GET', '/sitemap.xml');
const locs = [...sm.html.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => new URL(decode(m[1])));
ok(sm.status === 200 && locs.length > 0, 'sitemap.xml lists pages', `${sm.status}, ${locs.length} pages`);
ok(locs.every((u) => sameSite(u.host) && u.protocol === 'https:'), 'every sitemap address is on this site, https', locs.find((u) => !sameSite(u.host))?.href);
const pages = [...new Set([...locs.map((u) => u.pathname + u.search), ...(CFG.extraPages || [])])];
ok(pages.length >= CFG.minPages, `at least ${CFG.minPages} pages to check (found ${pages.length})`);
const BAD = [[/\bundefined\b/, 'the word "undefined"'], [/\bNaN\b/, '"NaN"'], [/\[object Object\]/, '"[object Object]"'], [/lorem ipsum/i, 'placeholder text'], [/\u2014/, 'an em dash']];
const refs = new Map(); let pagesOk = 0;
await pool(pages, 6, async (p) => {
  const r = await req('GET', p); const why = [];
  if (r.status !== 200) why.push(`status ${r.status}`);
  else {
    const title = decode((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(r.html) || [])[1] || '').trim();
    if (!title) why.push('no title'); else if (/\u2014/.test(title)) why.push('em dash in the title');
    const h1 = (r.html.match(/<h1[\s>]/gi) || []).length; if (h1 !== 1) why.push(`${h1} main headings, wanted 1`);
    const hs = [...r.html.replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, '').matchAll(/<h([1-6])[\s>]/gi)].map((m) => +m[1]);
    if (hs[0] !== 1) why.push(`the first heading is H${hs[0]}, wanted H1`);
    const jump = hs.findIndex((l, i) => i && l > hs[i - 1] + 1); if (jump > 0) why.push(`headings skip from H${hs[jump - 1]} to H${hs[jump]}`);
    if (!/<meta[^>]+name=["']description["'][^>]+content=["'][^"']{20,}/i.test(r.html)) why.push('no description for search and sharing');
    for (const [re, what] of BAD) { const m = re.exec(r.text); if (m) why.push(`${what}: "...${r.text.slice(Math.max(0, m.index - 40), m.index + 30).trim()}..."`); }
    const body = r.html.replace(/<script\b[\s\S]*?<\/script>/gi, ' ');
    for (const m of body.matchAll(/\s(?:href|src|poster)=["']([^"']+)["']/gi)) add(m[1], p);
    for (const m of body.matchAll(/\s(?:srcset|imagesrcset)=["']([^"']+)["']/gi)) for (const part of decode(m[1]).split(/,\s+/)) add(part.trim().split(/\s+/)[0], p);
  }
  if (why.length) ok(false, `page ${p}`, why.join('; ')); else pagesOk++;
});
function add(raw, from) {
  let v = decode(raw).trim(); if (!v || /^(#|mailto:|tel:|sms:|javascript:|data:|blob:)/i.test(v)) return;
  let u; try { u = new URL(v, `https://${HOST}${from}`); } catch { return; }
  if (!/^https?:$/.test(u.protocol) || !sameSite(u.host)) return;
  const key = u.pathname + u.search; if (!refs.has(key)) refs.set(key, from);
}
ok(pagesOk === pages.length, `every page loads with a title, one main heading, a description and clean text (${pagesOk} of ${pages.length})`);

// --- 2. every internal link and file those pages point at ---
let refsOk = 0; const list = [...refs.keys()];
await pool(list, 8, async (k) => { const s = await settle(k); if (s === 200) refsOk++; else ok(false, `broken link or file ${k}`, `status ${s}, linked from ${refs.get(k)}`); });
ok(refsOk === list.length && list.length >= pages.length, `every internal link and file resolves (${refsOk} of ${list.length})`);

// --- 3. the basics ---
let r = await req('GET', '/robots.txt'); ok(r.status === 200 && /sitemap/i.test(r.html), 'robots.txt is served and names the sitemap', r.status);
r = await req('GET', '/verify-no-such-page-' + Date.now()); ok(r.status === 404, 'a page that does not exist answers 404', r.status);
ok(mails().length === 0, 'loading pages sends no email', mails().length);

// --- 4. this site's own checks ---
const extra = path.join(HERE, 'extra.mjs');
if (fs.existsSync(extra)) await (await import(pathToFileURL(extra).href)).default({ req, ok, mails, ROOT, HOST });
else console.log('note  no scripts/verify/extra.mjs: this site has no checks of its own');

stop();
console.log(`${pages.length} pages, ${list.length} links and files`);
console.log(`${pass + fail} checks, ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
