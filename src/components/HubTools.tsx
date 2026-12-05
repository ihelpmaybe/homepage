import { cloneTiles, otherTiles, workTiles } from "@/data/hubTiles";
import { HubNoscript } from "./HubNoscript";
import { HubRail } from "./HubRail";

export function WorkTools() {
  return (
    <>
      <HubRail
        id="work"
        eyebrow="Public tools"
        heading="My work"
        lede="PulseChain and HEX apps — self-custody faces, boards, and tip rails."
        items={workTiles}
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
        lede="Open boards and analyzers on public Pulse / HEX data — fork what helps."
        items={cloneTiles}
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
        lede="Other tools I like."
        items={otherTiles}
      />
      <HubNoscript heading="Other things" items={otherTiles} />
    </>
  );
}
