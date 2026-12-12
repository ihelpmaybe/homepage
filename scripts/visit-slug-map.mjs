/**
 * Tile id → visitSlug (ANALYTICS / visits-sites). Unknown id falls back to id.
 * Keep in sync with ihelpmaybe.github.io/js/visits-sites.js + ANALYTICS.md.
 */
export const VISIT_SLUG_BY_TILE_ID = {
  "chain-brief": "chain-brief",
  surveys: "surveys",
  bropulse: "bropulse",
  "hex-clout": "hex-clout",
  "pulse-sandbox": "sandbox",
  "pulse-perch": "perch",
  "pulse-heartbeat": "pulse-heartbeat",
  "hearts-archive": "hearts",
  sellhex: "sellhex",
  "hex-watch": "hex-watch",
  "hex-stake-profit-sim": "hex-sim",
  "hsi-watch": "hsi-watch",
  pulsetape: "pulsetape",
  bubbles: "bubbles",
  "free-super-chat": "free-super-chat",
  "tip-wallet": "tip",
  "just-the-tip": "just-the-tip",
  "pulsechain-garden": "garden",
  "pulse-delta-discounts": "delta",
  "pulse-hex-daily": "pulse-hex-daily",
  "thebestchart-archive": "chart",
  "hex-tv-guide": "guide",
  "hex-channels": "hex-channels",
  "bake-hex-today": "bake-hex-today",
  "hsi-today": "hsi-today",
  "pulse-alerts": "pulse-alerts",
};

/** Extra path aliases that resolve to a visitSlug (legacy / redirects). */
export const EXTRA_PATHS_BY_VISIT_SLUG = {
  perch: ["/pulse-trezor/", "/pulse-perch-everywhere/"],
  hearts: ["/hearts/"],
  tip: ["/tip/"],
  "free-super-chat": ["/pulsetext/"],
  "just-the-tip": ["/just-the-tip/", "/lovense-emu/"],
  socials: ["/chats/"],
  "pulse-heartbeat": ["/pls-eth-viz/"],
};
