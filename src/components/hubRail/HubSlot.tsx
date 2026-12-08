import type { HubTile } from "@/data/hubTiles";

type HubSlotProps = {
  tile: HubTile;
};

export function HubSlot({ tile }: HubSlotProps) {
  return (
    <article className="hub-slot video-slot">
      {/* video-frame class lets existing focusSlots scale the card */}
      <div className="hub-card video-frame">
        <a className="hub-card-main" href={tile.href} rel="noopener">
          <span className="hub-card-head">
            {tile.icon ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="hub-card-icon"
                src={tile.icon}
                alt=""
                width={28}
                height={28}
              />
            ) : (
              <span className="hub-card-icon hub-card-icon--blank" aria-hidden />
            )}
            <span className="hub-card-name">{tile.name}</span>
          </span>
          <span className="hub-card-desc">{tile.desc}</span>
        </a>
        {tile.credit?.href ? (
          <a
            className="hub-card-credit"
            href={tile.credit.href}
            rel="noopener"
            target="_blank"
          >
            {tile.credit.label}
          </a>
        ) : (
          <p
            className={`hub-card-credit${tile.credit ? "" : " is-empty"}`}
            aria-hidden={tile.credit ? undefined : true}
          >
            {tile.credit?.label ?? ""}
          </p>
        )}
        {tile.links.length > 0 ? (
          <p className="hub-card-links">
            {tile.links.map((link) => (
              <a
                key={`${tile.id}-${link.kind}-${link.label}`}
                className={`hub-opt hub-opt--${link.kind}`}
                href={link.href}
                rel="noopener"
              >
                {link.label}
              </a>
            ))}
          </p>
        ) : (
          <p className="hub-card-links is-empty" aria-hidden="true" />
        )}
      </div>
    </article>
  );
}
