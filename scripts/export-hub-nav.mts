/**
 * Export hub-nav.json from hubTiles.ts (sole catalog source).
 * Run: node --experimental-strip-types scripts/export-hub-nav.mts
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  EXTRA_PATHS_BY_VISIT_SLUG,
  VISIT_SLUG_BY_TILE_ID,
} from "./visit-slug-map.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const tilesUrl = pathToFileURL(join(root, "src/data/hubTiles.ts")).href;

type HubLink = { kind: string; label: string; href: string };
type HubTile = {
  id: string;
  name: string;
  desc: string;
  href: string;
  icon?: string;
  links: HubLink[];
};

const {
  workTiles,
  cloneTiles,
  otherTiles,
}: {
  workTiles: HubTile[];
  cloneTiles: HubTile[];
  otherTiles: HubTile[];
} = await import(tilesUrl);

const PAGES = "https://ihelpmaybe.github.io";

function pathFromHref(href: string): string | null {
  try {
    const u = new URL(href, PAGES);
    if (u.hostname !== "ihelpmaybe.github.io") return null;
    let p = u.pathname || "/";
    if (!p.endsWith("/")) p += "/";
    return p;
  } catch {
    return null;
  }
}

const EXTRA_PATHS = EXTRA_PATHS_BY_VISIT_SLUG as Record<string, string[]>;
const VISIT_SLUGS = VISIT_SLUG_BY_TILE_ID as Record<string, string>;

function pathsForTile(tile: HubTile, visitSlug: string): string[] {
  const set = new Set<string>();
  const fromHref = pathFromHref(tile.href);
  if (fromHref && fromHref !== "/") set.add(fromHref);
  for (const link of tile.links) {
    const p = pathFromHref(link.href);
    if (p && p !== "/") set.add(p);
  }
  for (const extra of EXTRA_PATHS[visitSlug] || []) {
    set.add(extra.endsWith("/") ? extra : `${extra}/`);
  }
  return [...set];
}

function mapTile(tile: HubTile) {
  const visitSlug = VISIT_SLUGS[tile.id] || tile.id;
  return {
    id: tile.id,
    visitSlug,
    paths: pathsForTile(tile, visitSlug),
    name: tile.name,
    desc: tile.desc,
    href: tile.href,
    icon: tile.icon || null,
    links: tile.links.map((l) => ({
      kind: l.kind,
      label: l.label,
      href: l.href,
    })),
  };
}

const payload = {
  v: 1,
  hub: `${PAGES}/`,
  allApps: `${PAGES}/#work`,
  generatedAt: new Date().toISOString(),
  sections: [
    { id: "work", label: "Tools", tiles: workTiles.map(mapTile) },
    { id: "clones", label: "Clones", tiles: cloneTiles.map(mapTile) },
    { id: "other", label: "Other", tiles: otherTiles.map(mapTile) },
  ],
};

const outPath = join(root, "public", "hub-nav.json");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
const n = payload.sections.reduce((a, s) => a + s.tiles.length, 0);
console.log(`hub-nav.json → ${n} tiles → ${outPath}`);
