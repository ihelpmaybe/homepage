/**
 * Local cohesion checks — tiles vs hub-nav vs kit presence. No push.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const homepage = join(__dirname, "..");
const twin = join(homepage, "..", "ihelpmaybe.github.io");
const navPath = join(homepage, "public", "hub-nav.json");

let failed = 0;
function ok(msg) {
  console.log(`OK  ${msg}`);
}
function bad(msg) {
  console.error(`FAIL ${msg}`);
  failed++;
}

for (const f of ["chrome.js", "chrome.css", "footer.js", "hub-nav.json"]) {
  if (existsSync(join(homepage, "public", f))) ok(`homepage/public/${f}`);
  else bad(`missing homepage/public/${f}`);
  if (existsSync(join(twin, f))) ok(`twin/${f}`);
  else bad(`missing twin/${f}`);
  if (existsSync(join(twin, "kit", f))) ok(`twin/kit/${f}`);
  else bad(`missing twin/kit/${f}`);
}

if (!existsSync(navPath)) {
  bad("hub-nav.json not generated");
  process.exit(1);
}

const nav = JSON.parse(readFileSync(navPath, "utf8"));
if (nav.v !== 1) bad("hub-nav v");
else ok("hub-nav v=1");
if (nav.allApps !== "https://ihelpmaybe.github.io/#work") {
  bad(`allApps=${nav.allApps}`);
} else ok("allApps → /#work");

let tiles = 0;
const ids = new Set();
for (const sec of nav.sections || []) {
  for (const t of sec.tiles || []) {
    tiles++;
    if (!t.visitSlug) bad(`tile ${t.id} missing visitSlug`);
    if (ids.has(t.id)) bad(`duplicate id ${t.id}`);
    ids.add(t.id);
  }
}
ok(`${tiles} tiles, ${ids.size} unique ids`);

if (failed) {
  console.error(`\n${failed} cohesion check(s) failed`);
  process.exit(1);
}
console.log("\ncohesion verify passed (local)");
