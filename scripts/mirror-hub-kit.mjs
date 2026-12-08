/**
 * Keep ihelpmaybe.github.io root kit == kit/ copies for chrome + footer.
 */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const homepage = join(__dirname, "..");
const twin = join(homepage, "..", "ihelpmaybe.github.io");
const kitDir = join(twin, "kit");

const files = [
  "chrome.js",
  "chrome.css",
  "footer.js",
  "footer.css",
  "hub-nav.json",
];

mkdirSync(kitDir, { recursive: true });

for (const name of files) {
  const src = join(homepage, "public", name);
  if (!existsSync(src)) {
    console.warn(`skip missing ${name}`);
    continue;
  }
  const rootDest = join(twin, name);
  const kitDest = join(kitDir, name);
  copyFileSync(src, rootDest);
  copyFileSync(src, kitDest);
  console.log(`mirrored ${name}`);
}
