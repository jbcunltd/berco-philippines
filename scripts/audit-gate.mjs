// npm audit as a gate. Fails on any high or critical finding EXCEPT the named
// exemptions below, each with its reason. Never widen this list to make CI pass.
import { execSync } from 'node:child_process'

const EXEMPT = {
  // Pre-existing on main before the bot branch: Next 14.2.35 and the postcss it bundles.
  // The fix is a Next major upgrade (16.x), a separate change to the whole site.
  next: 'pre-existing, needs the Next major upgrade',
  postcss: 'pre-existing, comes in through next',
}

let raw
try { raw = execSync('npm audit --omit=dev --json', { encoding: 'utf8' }) } catch (e) { raw = e.stdout }
const vulns = JSON.parse(raw).vulnerabilities || {}
const serious = Object.entries(vulns).filter(([, v]) => v.severity === 'high' || v.severity === 'critical')
const blocking = serious.filter(([name]) => !(name in EXEMPT))
for (const [name, v] of serious) process.stdout.write(`${name} ${v.severity} ${name in EXEMPT ? 'EXEMPT: ' + EXEMPT[name] : 'BLOCKING'}\n`)
process.stdout.write(`high/critical: ${serious.length}, exempt: ${serious.length - blocking.length}, blocking: ${blocking.length}\n`)
process.exit(blocking.length ? 1 : 0)
