/**
 * Print donation addresses for offline audit.
 * Reads wallets.ts as text so we don't need a TS loader.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "src/data/wallets.ts"), "utf8");

const footer = src.match(
  /export const FOOTER_DONATION\s*=\s*\{[\s\S]*?address:\s*"([^"]+)"[\s\S]*?\}/,
);
if (!footer) {
  console.error("Could not find FOOTER_DONATION in src/data/wallets.ts");
  process.exit(1);
}

const label =
  src.match(/label:\s*"([^"]+)"/)?.[1] ?? "Footer donation";
const address = footer[1];

console.log("Donation wallets (from src/data/wallets.ts)\n");
console.log(`${label}`);
console.log(`  ${address}\n`);
console.log("1 address. Compare to site footer after hard refresh.");
