/**
 * Fail if app source gains network/analytics call patterns.
 * Walks src/ in pure Node (no ripgrep required).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcRoot = join(root, "src");

const patterns = [
  { name: "fetch(", re: /\bfetch\s*\(/ },
  { name: "axios", re: /\baxios\b/ },
  { name: "gtag(", re: /\bgtag\s*\(/ },
  { name: "googletagmanager", re: /googletagmanager/i },
  { name: "google-analytics", re: /google-analytics/i },
  { name: "fbq(", re: /\bfbq\s*\(/ },
  { name: "mixpanel", re: /\bmixpanel\b/i },
  { name: "segment.com", re: /segment\.com/i },
  { name: "hotjar", re: /\bhotjar\b/i },
  { name: "sentry.io", re: /sentry\.io/i },
  { name: "posthog", re: /\bposthog\b/i },
];

const EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXT.has(extname(p))) out.push(p);
  }
  return out;
}

let failed = false;
for (const file of walk(srcRoot)) {
  const text = readFileSync(file, "utf8");
  const rel = relative(root, file).replaceAll("\\", "/");
  const lines = text.split(/\r?\n/);
  for (const { name, re } of patterns) {
    lines.forEach((line, i) => {
      if (!re.test(line)) return;
      // Allow comment-only mentions
      const trimmed = line.trim();
      if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) {
        return;
      }
      failed = true;
      console.error(`${rel}:${i + 1}: matched ${name}\n  ${trimmed}`);
    });
  }
}

if (failed) {
  console.error("\naudit:grep failed — unexpected network/analytics hits in src/");
  process.exit(1);
}

console.log("audit:grep ok — no fetch/analytics SDK patterns in src/");
