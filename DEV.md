# Working on this site

Short map for anyone new. Read this before touching intro, scroll, icons, or wallets.

## Quick start

```bash
npm install
npm run dev
```

`npm run build` must stay green. This Next.js version can differ from what you know — check `node_modules/next/dist/docs/` and keep `AGENTS.md`.

## Where things live

| Concern | Path |
|--------|------|
| Intro timeline | `src/components/Splash.tsx` (+ `splash/buildIntroTimeline`, `sequence`) |
| Intro / flood shared state | `src/lib/blood-state.ts` |
| 3D logo | `src/components/scene/` — home only (`SceneCanvas`); policy/crypto pages skip WebGL |
| Scroll (Lenis + anchors) | `src/components/SmoothScroll.tsx`, `src/lib/scroll-to.ts` |
| Hub rails | `src/components/HubRail.tsx`, `src/data/hubTiles.ts` |
| Donate addresses | `src/data/wallets.ts` only |
| Contact email | `src/data/contact.ts` only |
| Public audit | `AUDIT.md` + `npm run audit:site` |
| Styles | `src/app/globals.css` → `src/app/styles/*.css` |
| Favicons / PWA icons | `public/` only (`favicon.ico`, `apple-icon.png`, `icon-192.png`, `icon-512.png`) |

## Footguns (already hardened — don’t undo)

### Intro + HMR
Splash locks `overflow: hidden` during the intro. Cleanup and `SmoothScroll` call `unlockScroll()` so Fast Refresh mid-intro doesn’t freeze the page. Soft nav skips the splash via in-memory `hasSeenIntro()` + `intro-done` class. Full reload replays.

**Never use a plain `<a href="/#section">` from another route** — that full-reloads and replays the intro. Nav uses Next `<Link href="/#…">` + `skipIntroNow()`.

### Two scroll systems
Lenis + GSAP ScrollTrigger + native `window.scrollTo` fallback. **Always** jump in-page via `scrollToId()` from `src/lib/scroll-to.ts`. Lenis pauses during iframe fullscreen on purpose.

`scrollToId` refreshes ScrollTrigger (pin spacers) before measuring, then corrects one frame later. Boot / soft-nav deep links use `scrollToIdWhenReady` — waits for `.intro-done`, then settles after pin layout.

### Hash link hijack
`SmoothScroll` captures clicks on `#section` / `/#section` so Next `<Link>` doesn’t fight Lenis. Opt out with `data-native-nav` on the link (or an ancestor). External `https://…#…` URLs are not hijacked.

### Module mutable state
`bloodState`, `pointer`, `interact` are module singletons (frame-synced, no React churn). Splash owns phase/red/absorb writes. Logo resets interact on unmount. Don’t leave `absorb` half-set if you abort the intro — use `resetBloodVisuals()`.

### Splash copy
Creed lines are structured React parts in `SEQUENCE` — not `innerHTML`. Keep it static; never feed CMS/user text in without a proper escape path.

### Wallets
Edit `src/data/wallets.ts` only. Shape checks run at import — a bad paste fails `dev`/`build` on purpose.

### Perf tier
`getPerfTier()` is a heuristic (coarse pointer / narrow / save-data / low-mem), **not** a GPU check. Touch laptops with a fine pointer stay on `"high"`.

### Icons
**One copy:** files under `public/`. Do not add `src/app/favicon.ico`, `apple-icon.png`, or `icon.png` — Next file conventions would serve a second stale set. Metadata in `layout.tsx` + `manifest.ts` point at `/public`.

### Odysee embeds
Never put a lasting CSS `transform` on embed cards — breaks iframe fullscreen. VideoRail already clears transforms on slots that have iframes; keep it that way. Pointer-events toggle with focus so only the centered card is clickable.

## Privacy / public by design
Email (`src/data/contact.ts`) and wallet addresses (`src/data/wallets.ts`) are intentional public contact surfaces. No secrets belong in this repo. See **`AUDIT.md`**.

## Ship extras

- 404 / error: `src/app/not-found.tsx`, `src/app/error.tsx`
- SEO: `src/app/robots.ts`, `src/app/sitemap.ts` (set `NEXT_PUBLIC_SITE_URL` in prod)
- Security headers: `next.config.ts` `headers()` — CSP allows Odysee iframes
- Intro skip: Splash “Skip intro” + Escape; subpages get `intro-done` before paint via layout script
