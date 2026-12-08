import { cloneTiles, otherTiles, workTiles } from "@/data/hubTiles";
import { HubNoscript } from "./HubNoscript";
import { HubRail } from "./HubRail";

/** Full catalogs on the face — dense grid, no teaser cap. Browse stays for search/filter. */

export function WorkTools() {
  return (
    <>
      <HubRail
        id="work"
        eyebrow="Public tools"
        heading="My work"
        lede="Every public tool face — Live, Peek, and GitHub where they exist."
        items={workTiles}
        browseSection="work"
        layout="grid"
      />
      <HubNoscript heading="My work" items={workTiles} />
    </>
  );
}

export function CloneTools() {
  return (
    <>
      <HubRail
        id="clones"
        eyebrow="Open clones"
        heading="Clones"
        lede="Rebuild faces on public data — not scrapes of the originals."
        items={cloneTiles}
        browseSection="clones"
        layout="grid"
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
        lede="Kits and extras."
        items={otherTiles}
        browseSection="other"
        layout="grid"
      />
      <HubNoscript heading="Other things" items={otherTiles} />
    </>
  );
}
