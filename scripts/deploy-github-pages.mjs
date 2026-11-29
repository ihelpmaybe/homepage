/**
 * Build is separate (`npm run build`). This syncs `out/` → ihelpmaybe.github.io
 * while keeping existing tool subfolders (pulse-portfolio, hex-watch, …).
 *
 * Usage:
 *   node scripts/deploy-github-pages.mjs [path-to-github.io]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "out");
const pagesDir =
  process.argv[2] ||
  path.resolve("c:/Users/punki/Desktop/windows-clone/ihelpmaybe.github.io");

/** Tool / asset folders that must survive a hub redeploy. */
const KEEP_DIRS = new Set([
  ".git",
  "free-super-chat",
  "hex-watch",
  "icons",
  "just-the-tip",
  "lovense-emu",
  "pulse-apphex-radar",
  "pulse-apphex-sq",
  "pulse-delta-discounts",
  "pulse-hex-daily",
  "pulse-hex-stake-analyzer",
  "pulse-hexmob",
  "pulse-portfolio",
  "pulsetext",
  "thebestchart-archive",
  "hex-tv-guide",
  "tip-wallet",
]);

/** Root files from the old static hub that the Next export replaces. */
const DROP_ROOT_FILES = new Set([
  "index.html",
  "styles.css",
  "404.html",
  "_check_q_links.py",
  "_gen_questionnaires.py",
]);

function copyTree(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, ent.name);
    const to = path.join(dest, ent.name);
    if (ent.isDirectory()) copyTree(from, to);
    else fs.copyFileSync(from, to);
  }
}

function rmrf(p) {
  fs.rmSync(p, { recursive: true, force: true });
}

if (!fs.existsSync(outDir)) {
  console.error("Missing out/ — run: npm run build");
  process.exit(1);
}
if (!fs.existsSync(pagesDir)) {
  console.error(`Pages repo not found: ${pagesDir}`);
  process.exit(1);
}

// Drop old hub chrome at root (not tool folders)
for (const name of fs.readdirSync(pagesDir)) {
  if (KEEP_DIRS.has(name)) continue;
  const full = path.join(pagesDir, name);
  const st = fs.statSync(full);
  if (st.isDirectory()) {
    // Replace Next-owned routes (questionnaires, policy, support, _next, …)
    rmrf(full);
  } else if (DROP_ROOT_FILES.has(name) || name.endsWith(".html")) {
    fs.unlinkSync(full);
  }
}

copyTree(outDir, pagesDir);

// GitHub Pages: never run Jekyll on _next / underscore paths
const nojekyll = path.join(pagesDir, ".nojekyll");
if (!fs.existsSync(nojekyll)) fs.writeFileSync(nojekyll, "");

console.log(`deploy-github-pages ok → ${pagesDir}`);
console.log("Kept tool folders; wrote Next export + .nojekyll");
