/**
 * Print donation addresses for offline audit.
 * Ensures wallets.ts fallback matches signed public/donate.json + valid Ed25519 sig.
 */
import { createPublicKey, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "src/data/wallets.ts"), "utf8");
const donateJson = JSON.parse(
  readFileSync(join(root, "public/donate.json"), "utf8"),
);
const pubB64 = readFileSync(join(root, "scripts/donate-pubkey.spki.b64"), "utf8").trim();
const pubTs = readFileSync(join(root, "src/lib/donate-pubkey.ts"), "utf8");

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
const updated = String(donateJson?.updated ?? "");
const v = Number(donateJson?.v ?? 0);
const sigB64 = String(donateJson?.sig ?? "");

console.log("Donation wallets\n");
console.log(`fallback (wallets.ts): ${label}`);
console.log(`  ${address}`);
console.log(`remote (public/donate.json → ihelpmaybe.github.io/donate.json):`);
console.log(`  ${remoteLabel}`);
console.log(`  ${remoteAddr}`);
console.log(`  v=${v} updated=${updated} sig=${sigB64 ? "present" : "MISSING"}\n`);

if (remoteAddr !== address) {
  console.error(
    "MISMATCH: public/donate.json address !== FOOTER_DONATION.address — fix before shipping.",
  );
  process.exit(1);
}

if (!pubTs.includes(pubB64)) {
  console.error("MISMATCH: src/lib/donate-pubkey.ts !== scripts/donate-pubkey.spki.b64");
  process.exit(1);
}

if (v !== 1 || !sigB64 || !/^\d{4}-\d{2}-\d{2}$/.test(updated)) {
  console.error("donate.json missing v/sig/updated — run: npm run donate:sign");
  process.exit(1);
}

const msg = Buffer.from(
  `v${v}\n${updated}\n${String(remoteAddr).toLowerCase()}\n${remoteLabel}`,
  "utf8",
);
const publicKey = createPublicKey({
  key: Buffer.from(pubB64, "base64"),
  format: "der",
  type: "spki",
});
const ok = verify(null, msg, publicKey, Buffer.from(sigB64, "base64"));
if (!ok) {
  console.error("INVALID SIGNATURE on public/donate.json — refuse to ship.");
  process.exit(1);
}

console.log("OK — fallback matches hosted donate.json + Ed25519 sig valid.");
