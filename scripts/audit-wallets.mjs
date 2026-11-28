/**
 * Print donation addresses for offline audit.
 * Ensures wallets.ts fallback matches public/donate.json (runtime source of truth).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "src/data/wallets.ts"), "utf8");
const donateJson = JSON.parse(
  readFileSync(join(root, "public/donate.json"), "utf8"),
);

const footer = src.match(
  /export const FOOTER_DONATION\s*=\s*\{[\s\S]*?address:\s*"([^"]+)"[\s\S]*?\}/,
);
if (!footer) {
  console.error("Could not find FOOTER_DONATION in src/data/wallets.ts");
  process.exit(1);
}

const label = src.match(/label:\s*"([^"]+)"/)?.[1] ?? "Footer donation";
const address = footer[1];
const remoteAddr = donateJson?.pulse?.address;
const remoteLabel = donateJson?.pulse?.label ?? label;

console.log("Donation wallets\n");
console.log(`fallback (wallets.ts): ${label}`);
console.log(`  ${address}`);
console.log(`remote (public/donate.json → ihelpmaybe.github.io/donate.json):`);
console.log(`  ${remoteLabel}`);
console.log(`  ${remoteAddr}\n`);

if (remoteAddr !== address) {
  console.error(
    "MISMATCH: public/donate.json address !== FOOTER_DONATION.address — fix before shipping.",
  );
  process.exit(1);
}
console.log("OK — fallback matches hosted donate.json.");
