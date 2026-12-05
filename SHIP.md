# Ship

For whoever publishes this site.

## Preflight

```bash
npm ci
npm run audit:site
```

Expect green build + hash test + grep audit.

## Identity hygiene

- Prefer an org / project identity on remotes and hosting if unlinkability matters.
- Do not commit `.vercel`, `.env`, or machine-local paths.

## Env

Set on the host only (not in git):

```bash
NEXT_PUBLIC_SITE_URL=https://ihelpmaybe.github.io
```

## Deploy (GitHub Pages)

`next.config.ts` uses `output: "export"`. Build then merge into the Pages repo **without** wiping child app peeks:

```powershell
npm ci
npm run build
# copy hub shell only — keep pulse-sandbox/, surveys/, peeks, etc.
$out = "out"
$hub = "..\ihelpmaybe.github.io"
Copy-Item "$out\*" $hub -Recurse -Force
# then push ihelpmaybe.github.io
```

After deploy: hard-refresh `/`, `/questionnaires`, `/support/about-crypto`, skip intro, hit a mid-page hash once.

Local `next start` is not the Pages path — use `npx serve out` to preview the export.

## What not to do

- Don’t paste personal emails, real names, or local usernames into README/commits/issues.
- Don’t force-push rewrite on a remote that already leaked a personal author unless you intend a full history scrub on that remote too.
