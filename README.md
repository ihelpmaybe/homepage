# ihelpmaybe

Static Next.js site: intro, 3D Pulse/HEX marks, hub tools, contact, support.

Not financial advice.

Live site: [https://ihelpmaybe.github.io](https://ihelpmaybe.github.io)

**Security auditors → [`AUDIT.md`](./AUDIT.md)** · **Ship → [`SHIP.md`](./SHIP.md)** · **Dev footguns → [`DEV.md`](./DEV.md)**

## Requirements

- [Node.js](https://nodejs.org/) 20+ (18+ may work; 24 is fine)
- npm (comes with Node)

## Install (node_modules)

From this folder:

```bash
npm install
```

That creates `node_modules/` (large — never send it in a zip). Then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production check:

```bash
npm run build
npm start
```

## Pack for Telegram (trim first)

Do **not** drag the whole project folder into Telegram — `node_modules` and `.next` make it huge.

### One command (recommended)

```bash
npm run pack:telegram
```

Writes `ihelpmaybe-site-YYYY-MM-DD.zip` in this folder. Send **that** zip only.

It excludes:

- `node_modules/`
- `.next/`
- `.git/`
- `.vercel/`
- prior pack zips

### Manual trim

Copy the project, delete these from the copy, then zip the copy:

| Delete | Why |
|--------|-----|
| `node_modules/` | Reinstall with `npm install` |
| `.next/` | Rebuild with `npm run build` |
| `.git/` | Optional; shrinks the zip |
| `.vercel/` | Local host junk |
| `*.zip` | Old packs |

### After someone receives the zip

```bash
# unzip, cd into the folder, then:
npm install
npm run dev
```

## Audit shortcuts

```bash
npm run audit:grep      # no fetch / analytics SDK patterns in src/
npm run audit:wallets   # print donation addresses from source
npm run build           # wallet format checks must pass
```

## Edit content (all under `src/data/`)

| What | File |
|------|------|
| Contact | `src/data/contact.ts` |
| Wallets | `src/data/wallets.ts` |
| Hub tiles / campaign | `src/data/hubTiles.ts`, `campaign.ts` |
| Policy (optional) | `src/data/policy.ts` |

## Env

Optional production URL for sitemap / OG (defaults to `https://ihelpmaybe.github.io`):

```bash
NEXT_PUBLIC_SITE_URL=https://ihelpmaybe.github.io
```

No secrets belong in this repo. `.env*` is gitignored (`.env.example` is kept).
