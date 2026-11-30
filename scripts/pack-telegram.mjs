/**
 * Zip a clean source tree for handoff (Telegram, etc.).
 * Excludes node_modules, .next, and other local junk — receiver runs npm install.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stamp = new Date().toISOString().slice(0, 10);
const outZip = path.join(root, `ihelpmaybe-site-${stamp}.zip`);

const skipDir = new Set([
  "node_modules",
  ".next",
  ".git",
  ".vercel",
  "coverage",
  ".turbo",
]);

const skipFile = new Set([
  ".DS_Store",
  "Thumbs.db",
  "*.tsbuildinfo",
]);

function shouldSkip(name, isDir) {
  if (isDir && skipDir.has(name)) return true;
  if (!isDir && (skipFile.has(name) || name.endsWith(".tsbuildinfo"))) return true;
  if (!isDir && name.startsWith("ihelpmaybe-site-") && name.endsWith(".zip")) {
    return true;
  }
  return false;
}

function copyTree(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    if (shouldSkip(ent.name, ent.isDirectory())) continue;
    const from = path.join(src, ent.name);
    const to = path.join(dest, ent.name);
    if (ent.isDirectory()) copyTree(from, to);
    else fs.copyFileSync(from, to);
  }
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ihelpmaybe-pack-"));
const staged = path.join(tmp, "website2");

try {
  copyTree(root, staged);
  if (fs.existsSync(outZip)) fs.unlinkSync(outZip);

  // PowerShell Compress-Archive is reliable on this machine
  const ps = `
    Compress-Archive -Path '${staged.replace(/'/g, "''")}\\*' -DestinationPath '${outZip.replace(/'/g, "''")}' -Force
  `;
  execFileSync(
    "powershell.exe",
    ["-NoProfile", "-Command", ps],
    { stdio: "inherit" },
  );

  const mb = (fs.statSync(outZip).size / (1024 * 1024)).toFixed(2);
  console.log(`pack:telegram ok → ${outZip} (${mb} MB)`);
  console.log("Send that zip. Receiver: unzip, then npm install && npm run dev");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
