# Audit guide

This site is meant to be **easy to verify**. No backend, no accounts, no analytics SDK, no hidden network calls from app code.

## License

MIT — see `LICENSE` in the repo root. GitHub should report SPDX `MIT` after that file is on the default branch.

## What this app is

A static Next.js front end:

1. Marketing / creed intro
2. Hub of public Pulse / HEX tools
3. Optional policy stub (static text in repo — currently empty)
4. Donation address in footer (static string + format checks)
5. One public contact handle

There is **no server API**, **no database**, **no auth**, **no payment processor**.

## Trust surfaces (intentional public data)

| Surface | Where | Notes |
|---------|--------|------|
| Contact | `src/data/contact.ts` | Only contact string in app code |
| Donation wallets | `src/data/wallets.ts` | Format-validated at import; bad paste fails `build` |
| Policy | `src/data/policy.ts` | Static copy (empty until filled) |
| Site URL (SEO) | `NEXT_PUBLIC_SITE_URL` or default `https://ihelpmaybe.github.io` | Sitemap / OG only |

## What the browser talks to

| Destination | Why |
|-------------|-----|
| This origin | HTML/JS/CSS/assets |
| `odysee.com` | Allowed in CSP `frame-src` (no embeds on the site right now) |
| Fonts from `next/font` (Google) | via Next at build/serve time |

App source does **not** call `fetch` for analytics, wallets, or CMS. Confirm anytime:

```bash
npm run audit:grep
```

## How to verify wallets

1. Open `src/data/wallets.ts` — that array is what the Support UI shows.
2. Run `npm run build` — address shape checks run at module load; invalid addresses fail the build.
3. Run `npm run audit:wallets` — prints the same list for offline review.
4. Compare printed addresses to the live Support section (hard refresh).

Live tip jar is the **shared hub footer** (`footer.js` → `donate.json`, PulseChain only). `wallets.ts` keeps the same address for offline audit. Do not invent a second tip wallet for site chrome.

## Entry points (routes)

| Route | File |
|-------|------|
| `/` | `src/app/page.tsx` |
| `/questionnaires` | `src/app/questionnaires/page.tsx` |
| `/policy` | `src/app/policy/page.tsx` (empty stub) |
| `/support/about-crypto` | `src/app/support/about-crypto/page.tsx` |
| 404 / error | `src/app/not-found.tsx`, `src/app/error.tsx` |
| robots / sitemap / PWA | `src/app/robots.ts`, `sitemap.ts`, `manifest.ts` |

## Code map (no mystery folders)

```
src/
  app/           Next routes + layout + SEO
  components/    UI (splash, nav, rails, donate, scene)
  data/          All editable public content (audit here first)
  lib/           Scroll / intro / device helpers (no network)
public/          Static images + crypto logos only
```

Developer footguns (intro, Lenis, CSP): **`DEV.md`**.

## Security headers

`next.config.ts` sets CSP, `nosniff`, referrer policy, permissions policy. CSP allows Odysee frames and `'unsafe-inline'` for Next boot CSS/script — **not** `'unsafe-eval'`. Static `output: "export"` means those headers apply when the host serves them (e.g. `next start`); GitHub Pages may not emit the same HTTP headers — meta/docs should not claim eval. Do not tighten blindly without testing the intro and rails.

## What is *not* in this repo

- Private keys, seed phrases, `.env` secrets (`.env*` is gitignored)
- Tracking pixels / third-party analytics packages
- Admin panels or CMS credentials

## Suggested audit pass (15 minutes)

1. `npm ci && npm run build`
2. `npm run audit:grep` — expect no app `fetch`/analytics hits
3. `npm run audit:wallets` — copy list; spot-check against UI
4. Read `src/data/contact.ts` + `src/data/wallets.ts`
5. Skim `next.config.ts` CSP
6. Confirm `package.json` dependencies match what you expect (Three, GSAP, Lenis, Next only for runtime)
