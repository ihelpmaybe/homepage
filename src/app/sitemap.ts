import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const site =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://ihelpmaybe.github.io";

/** Public faces linked from the hub (canonical paths). */
const faces: { path: string; changeFrequency: MetadataRoute.Sitemap[0]["changeFrequency"]; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/call-to-action", changeFrequency: "weekly", priority: 0.95 },
  { path: "/questionnaires", changeFrequency: "weekly", priority: 0.9 },
  { path: "/socials/", changeFrequency: "weekly", priority: 0.9 },
  { path: "/start/", changeFrequency: "weekly", priority: 0.85 },
  { path: "/surveys/", changeFrequency: "weekly", priority: 0.9 },
  { path: "/bake-hex-today/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/bropulse/", changeFrequency: "daily", priority: 0.8 },
  { path: "/chain-brief/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/free-super-chat/", changeFrequency: "weekly", priority: 0.85 },
  { path: "/free-super-chat/tip/", changeFrequency: "weekly", priority: 0.85 },
  { path: "/hearts-archive/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/hex-channels/", changeFrequency: "weekly", priority: 0.75 },
  { path: "/hex-clout/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/hex-stake-profit-sim/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/hex-tv-guide/", changeFrequency: "daily", priority: 0.8 },
  { path: "/hex-watch/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/hsi-today/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/HSI-watch/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/Just-The-Tip/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/pulse-alerts/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/pulsechain-garden/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/pulse-delta-discounts/", changeFrequency: "daily", priority: 0.8 },
  { path: "/pulse-heartbeat/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/pulse-hex-daily/", changeFrequency: "daily", priority: 0.8 },
  { path: "/pulse-perch/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/pulse-sandbox/", changeFrequency: "weekly", priority: 0.85 },
  { path: "/pulsetape/", changeFrequency: "daily", priority: 0.8 },
  { path: "/thebestchart-archive/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/tip-wallet/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/SellHEX/", changeFrequency: "weekly", priority: 0.75 },
  { path: "/support/about-crypto", changeFrequency: "yearly", priority: 0.5 },
  { path: "/policy", changeFrequency: "yearly", priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return faces.map((f) => ({
    url: `${site}${f.path === "/" ? "/" : f.path}`,
    lastModified: now,
    changeFrequency: f.changeFrequency,
    priority: f.priority,
  }));
}
