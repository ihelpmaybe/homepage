import type { HubTile } from "@/data/hubTiles";

/** Plain link list for no-JS / crawlers — hub rails are client-animated. */
export function HubNoscript({
  heading,
  items,
}: {
  heading: string;
  items: HubTile[];
}) {
  return (
    <noscript>
      <section className="section section-inner" style={{ paddingBottom: "2rem" }}>
        <h2>{heading}</h2>
        <ul>
          {items.map((tile) => (
            <li key={tile.id}>
              <a href={tile.href} rel="noopener">
                {tile.name}
              </a>
              {" — "}
              {tile.desc}
            </li>
          ))}
        </ul>
      </section>
    </noscript>
  );
}
