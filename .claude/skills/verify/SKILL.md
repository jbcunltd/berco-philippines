---
name: verify
description: "Check a change to the Berco (bercohome.com) site by running the real pages and trying to break them. Use before saying any change to a page, a form, a link, an image or the sitemap is finished. Not needed for a change that touches no file the site serves."
user-invocable: true
---

# /verify: the Berco (bercohome.com) site

No change to this site is "done" until this passes.

## Run it

```bash
npm run verify
```

It builds the site, starts it on this machine, and checks it the way a visitor would meet it. Email is replaced by
`scripts/verify/standin.mjs`, and payment and Meta calls are refused. Nothing is sent. It always builds first, so it
checks the code as it is now. If it says node_modules is missing, run `npm ci` first.

**Pass = the last line reads `N checks, N passed, 0 failed`.** Report that line word for word, and the line above it
(pages, links and files). Any `FAIL` line names the page and what is wrong with it.

## What it checks

1. **Every page in the sitemap** loads, with a title, one main heading, a description for search and sharing, and clean
   text: no "undefined", no "NaN", no placeholder text and **no em dash** (house rule for anything a customer reads).
2. **Every internal link, image and file** those pages point at resolves. A missing photo size fails here.
3. **The basics.** robots.txt names the sitemap, a page that does not exist answers 404, loading pages sends no email.
4. **The bot tests** (`npm test`, 33 tests, 0 skipped) run first.
5. **Berco's own checks** (`scripts/verify/extra.mjs`, 10 checks). The site visit fee list is the agreed one, byte for byte the same as the payment site's. The site visit page shows the picker. The inquiry form refuses a bad submission and names the fields, drops a bot, accepts an inquiry with no email, and sends each good inquiry to sales@bercohome.com with plan, budget, timeline and name.

**Fee change:** three places together: the sheet tab "Berco Site Visit Fees", `app/site-visit/visit-places.json` here, and `lib/visit-places.json` in jbcunltdcorp. Then update `FEES_SHA256` in both repos' verify files. The payment itself is checked in jbcunltdcorp (`npm run verify` there).

## Rules

- **Never say it works if you did not see the pass line in this session.**
- **Changed behaviour on purpose? Change the check in the same commit.** This site's own checks go in `scripts/verify/extra.mjs`.
- **A new check must be seen to fail once.** Break what it guards, run, see `FAIL`, restore.
- **Removed pages on purpose?** Lower `minPages` in `scripts/verify/site.json` in the same commit. It is there so a
  sitemap that quietly loses pages fails.
- `scripts/verify/site.mjs` and `standin.mjs` are the same files in every JBC site repo. Improve one, copy to all.
- **What this does not prove:** how a page looks, real email delivery, or anything on the live site. After a deploy,
  open the changed page on the live address at phone width and look at it (the site-audit skill).
