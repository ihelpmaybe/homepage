/**
 * Sign public/donate.json with the offline Ed25519 private key.
 * Canonical message: v{v}\\n{updated}\\n{address.lower}\\n{label}
 *
 * Usage: node scripts/donate-sign.mjs
 */
import { createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const privPath = join(root, ".donate-signing-key.pkcs8");
const pubPath = join(root, "scripts/donate-pubkey.spki.b64");
const jsonPath = join(root, "public/donate.json");

if (!existsSync(privPath)) {
  console.error("Missing private key. Run: node scripts/donate-keygen.mjs");
  process.exit(1);
}

const data = JSON.parse(readFileSync(jsonPath, "utf8"));
const v = Number(data.v ?? 1);
const updated = String(data.updated ?? "");
const label = String(data.pulse?.label ?? "");
const address = String(data.pulse?.address ?? "");
if (!/^\d{4}-\d{2}-\d{2}$/.test(updated)) {
  console.error("donate.json.updated must be YYYY-MM-DD");
  process.exit(1);
}
if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
  console.error("donate.json.pulse.address invalid");
  process.exit(1);
}

const msg = Buffer.from(
  `v${v}\n${updated}\n${address.toLowerCase()}\n${label}`,
  "utf8",
);
const privateKey = createPrivateKey({
  key: readFileSync(privPath),
  format: "der",
  type: "pkcs8",
});
const sig = sign(null, msg, privateKey);
const sigB64 = sig.toString("base64");

const pubB64 = readFileSync(pubPath, "utf8").trim();
const publicKey = createPublicKey({
  key: Buffer.from(pubB64, "base64"),
  format: "der",
  type: "spki",
});
if (!verify(null, msg, publicKey, sig)) {
  console.error("Self-verify failed");
  process.exit(1);
}

const out = {
  v,
  updated,
  pulse: { label, address },
  sig: sigB64,
};
writeFileSync(jsonPath, `${JSON.stringify(out, null, 2)}\n`, "utf8");
console.log("Signed", jsonPath);
console.log("address", address);
console.log("sig", sigB64);
