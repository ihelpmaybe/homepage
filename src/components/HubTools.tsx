import { cloneTiles, otherTiles, workTiles } from "@/data/hubTiles";
import { HubNoscript } from "./HubNoscript";
import { HubRail } from "./HubRail";

/** Featured teasers — full catalog lives in Browse (hub-nav.json). */
const WORK_TEASER = [
  "chain-brief",
  "bropulse",
  "hex-clout",
  "free-super-chat",
  "tip-wallet",
  "pulse-sandbox",
  "hex-watch",
];
const CLONE_TEASER = [
  "bake-hex-today",
  "hsi-today",
  "thebestchart-archive",
  "pulsechain-garden",
  "hex-tv-guide",
  "pulse-delta-discounts",
];

function pick(tiles: typeof workTiles, ids: string[]) {
  const map = new Map(tiles.map((t) => [t.id, t]));
  return ids.map((id) => map.get(id)).filter(Boolean) as typeof workTiles;
}

export function WorkTools() {
  const teasers = pick(workTiles, WORK_TEASER);
  return (
    <>
      <HubRail
        id="work"
        eyebrow="Public tools"
        heading="My work"
        lede="Featured Pulse / HEX faces — Browse for the full catalog."
        items={teasers}
        browseSection="work"
      />
      <HubNoscript heading="My work" items={workTiles} />
    </>
  );
}

export function CloneTools() {
  const teasers = pick(cloneTiles, CLONE_TEASER);
  return (
    <>
      <HubRail
        id="clones"
        eyebrow="Open clones"
        heading="Clones"
        lede="Featured boards on public data — Browse for every clone."
        items={teasers}
        browseSection="clones"
      />
      <HubNoscript heading="Clones" items={cloneTiles} />
    </>
  );
}

export function OtherTools() {
  return (
    <>
      <HubRail
        id="other"
        eyebrow="Extras"
        heading="Other things"
        lede="Kits and extras — Browse for the full list."
        items={otherTiles}
        browseSection="other"
      />
      <HubNoscript heading="Other things" items={otherTiles} />
    </>
  );
}
