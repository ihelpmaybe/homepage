/**
 * One-shot Ed25519 keygen for donate.json signing.
 * Writes private key (gitignored) + public SPKI base64 (tracked).
 *
 * Usage: node scripts/donate-keygen.mjs
 * Never commit .donate-signing-key.pkcs8
 */
import { generateKeyPairSync } from "node:crypto";
import { writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const privPath = join(root, ".donate-signing-key.pkcs8");
const pubPath = join(root, "scripts/donate-pubkey.spki.b64");
const pubTsPath = join(root, "src/lib/donate-pubkey.ts");

if (existsSync(privPath)) {
  console.error(`Refusing to overwrite existing ${privPath}`);
  process.exit(1);
}

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const pkcs8 = privateKey.export({ type: "pkcs8", format: "der" });
const spkiB64 = publicKey.export({ type: "spki", format: "der" }).toString("base64");

writeFileSync(privPath, pkcs8);
writeFileSync(pubPath, `${spkiB64}\n`, "utf8");
writeFileSync(
  pubTsPath,
  `/** Ed25519 SPKI (base64) — verifies hub donate.json. Public only. */\n` +
    `export const DONATE_PUBKEY_SPKI_B64 = "${spkiB64}";\n`,
  "utf8",
);

console.log("Wrote private key:", privPath);
console.log("Wrote public key:", pubPath);
console.log("Wrote TS constant:", pubTsPath);
console.log("SPKI b64:", spkiB64);
console.log("Keep the private key offline. Next: npm run donate:sign");
