export type HubLinkKind = "live" | "peek" | "apk" | "releases" | "github";

export type HubLink = {
  kind: HubLinkKind;
  label: string;
  href: string;
};

export type HubCredit = {
  label: string;
  href?: string;
};

export type HubTile = {
  id: string;
  name: string;
  desc: string;
  href: string;
  icon?: string;
  /** Short upstream / inspiration line on clone cards. */
  credit?: HubCredit;
  links: HubLink[];
};

const GITHUB = "https://github.com/ihelpmaybe";
const PAGES = "https://ihelpmaybe.github.io";

function abs(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/")) return `${PAGES}${path}`;
  return path;
}

/** Public tools rail — keep in sync with live Pages export. */
export const workTiles: HubTile[] = [
  {
    id: "chain-brief",
    name: "Chain Brief",
    desc: "On-chain reports. You name it. I write what the public record shows.",
    href: abs("/chain-brief/"),
    icon: "/hub-icons/chain-brief.svg",
    links: [{ kind: "live", label: "Live", href: abs("/chain-brief/") }],
  },
  {
    id: "surveys",
    name: "Surveys",
    desc: "PulseChain network questionnaires — Demand first, then Talent.",
    href: abs("/surveys/"),
    icon: "/hub-icons/surveys.svg",
    links: [{ kind: "live", label: "Live", href: abs("/surveys/") }],
  },
  {
    id: "pulse-sandbox",
    name: "Pulse Sandbox",
    desc: "Alpha desk demo. Empty map. Paste an RPC. Reads run in the browser.",
    href: abs("/pulse-sandbox/"),
    links: [
      { kind: "live", label: "Demo", href: abs("/pulse-sandbox/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulse-sandbox` },
    ],
  },
  {
    id: "pulse-perch",
    name: "Pulse Perch",
    desc: "Trezor wallet face for Pulse — bag, send, swap, WalletConnect",
    href: `${PAGES}/pulse-perch/`,
    icon: "/hub-icons/perch-icon.svg",
    links: [
      { kind: "live", label: "Live", href: `${PAGES}/pulse-perch/` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulse-perch` },
    ],
  },
  {
    id: "pulse-heartbeat",
    name: "Pulse Heartbeat",
    desc: "Check if PulseChain is actually down — or just a bad RPC",
    href: `${PAGES}/pulse-heartbeat/`,
    icon: "/hub-icons/pulse-heartbeat.svg",
    links: [
      { kind: "live", label: "Live", href: `${PAGES}/pulse-heartbeat/` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulse-heartbeat` },
    ],
  },
  {
    id: "hearts-archive",
    name: "Heart’s Archive",
    desc: "On-chain newspaper — read + tip here; publish from Press ZIP",
    href: `${PAGES}/hearts-archive/`,
    icon: "/hub-icons/hearts-archive.svg",
    links: [
      { kind: "live", label: "Live", href: `${PAGES}/hearts-archive/` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/hearts-archive` },
    ],
  },
  {
    id: "sellhex",
    name: "SellHEX",
    desc: "Sell school for HEX — lessons, drills, and sell-path tools",
    href: `${PAGES}/SellHEX/#/school`,
    icon: "/hub-icons/sellhex.svg",
    links: [
      { kind: "live", label: "Live", href: `${PAGES}/SellHEX/#/school` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/SellHEX` },
    ],
  },
  {
    id: "hex-watch",
    name: "HEX Watch",
    desc: "Paste addresses — track HEX stakes on Ethereum and Pulse",
    href: abs("/hex-watch/"),
    icon: "/hub-icons/hex-watch.svg",
    links: [
      { kind: "live", label: "Live", href: abs("/hex-watch/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/HEX-watch` },
    ],
  },
  {
    id: "hex-stake-profit-sim",
    name: "HEX Stake Sim",
    desc: "Buy date → stake → USD P&L vs cost — inflation pulse and amount matrix",
    href: abs("/hex-stake-profit-sim/"),
    icon: "/hub-icons/hex-stake-sim.svg",
    links: [
      { kind: "live", label: "Live", href: abs("/hex-stake-profit-sim/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/hex-stake-profit-sim` },
    ],
  },
  {
    id: "hsi-watch",
    name: "HSI Watch",
    desc: "Watch Hedron HSIs and open loan liquidations on Ethereum and Pulse — no wallet, no bids",
    href: abs("/HSI-watch/"),
    icon: "/hub-icons/hsi-watch.svg",
    links: [
      { kind: "live", label: "Live", href: abs("/HSI-watch/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/HSI-watch` },
    ],
  },
  {
    id: "pulsetape",
    name: "PulseTape",
    desc: "PulseChain markets board + eHEX → pHEX lineage — chart matrix you can embed",
    href: abs("/pulsetape/"),
    icon: "/hub-icons/pulsetape.svg",
    links: [
      { kind: "live", label: "Live", href: abs("/pulsetape/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulsetape` },
    ],
  },
  {
    id: "bubbles",
    name: "Bubbles",
    desc: "Pulse, global, Pump Tires, and HEX creators as size-scaled packs — not financial advice",
    href: abs("/bubbles/"),
    icon: "/hub-icons/bubbles.svg",
    links: [
      { kind: "live", label: "Live", href: abs("/bubbles/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/bubbles` },
    ],
  },
  {
    id: "free-super-chat",
    name: "Free Super Chat",
    desc: "0% fee Pulse tip page + desktop Super Chat — tip here; open Desk for the app download.",
    href: abs("/free-super-chat/"),
    icon: "/hub-icons/free-super-chat.svg",
    links: [
      { kind: "live", label: "Tip", href: abs("/free-super-chat/tip/") },
      { kind: "peek", label: "Desk", href: abs("/free-super-chat/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/Free-Super-chat` },
    ],
  },
  {
    id: "tip-wallet",
    name: "Tip wallet",
    desc: "Android Pulse wallet — scan pay QRs, send, swap at 0% fee",
    href: abs("/tip-wallet/"),
    icon: "/hub-icons/tip-wallet-purple.svg",
    links: [
      { kind: "peek", label: "Web", href: abs("/tip-wallet/") },
      { kind: "apk", label: "APK", href: `${GITHUB}/Tip-wallet/releases` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/Tip-wallet` },
    ],
  },
  {
    id: "pulse-glance",
    name: "Pulse Glance",
    desc: "Smartwatch + phone — DexScreener watchlist and Pulse heartbeat",
    href: `${GITHUB}/pulse-glance`,
    icon: "/hub-icons/pulse-glance.svg",
    links: [
      { kind: "apk", label: "APK", href: `${GITHUB}/pulse-glance/releases/latest` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulse-glance` },
    ],
  },
  {
    id: "hex-countdown",
    name: "Hex Countdown",
    desc: "Smartwatch + phone — HEX stake end and 14-day grace",
    href: `${GITHUB}/hex-countdown`,
    icon: "/hub-icons/hex-countdown.svg",
    links: [
      { kind: "apk", label: "APK", href: `${GITHUB}/hex-countdown/releases/latest` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/hex-countdown` },
    ],
  },
  {
    id: "just-the-tip",
    name: "Just The Tip",
    desc: "Local tip-to-buzz for Lovense / Intiface — no accounts, no keys.",
    href: `${PAGES}/Just-The-Tip/`,
    icon: "/hub-icons/just-the-tip-app.png",
    links: [
      { kind: "live", label: "Live", href: `${PAGES}/Just-The-Tip/` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/Just-The-Tip` },
    ],
  },
];

export const cloneTiles: HubTile[] = [
  {
    id: "bropulse",
    name: "BroPulse",
    desc: "PulseChain majors, coin boards, and bag check. Not financial advice.",
    href: abs("/bropulse/"),
    icon: "/hub-icons/bropulse.svg",
    credit: {
      label: "Inspired by GoPulse-era Pulse boards",
      href: "https://gopulse.com/",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/bropulse/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/bropulse` },
    ],
  },
  {
    id: "hex-clout",
    name: "Hex Clout",
    desc: "Unofficial HEX starter desk — tour, read-only bag, stake shells. Not financial advice.",
    href: abs("/hex-clout/"),
    icon: "/hub-icons/hex-clout.svg",
    credit: {
      label: "Job peer of AppHEX-style starter desks — rebuild, not scrape",
      href: "https://apphex.win/",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/hex-clout/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/hex-clout` },
    ],
  },
  {
    id: "hex-calculator",
    name: "hex calculator",
    desc: "Unofficial HEX mining calculator — open source. Not financial advice.",
    href: abs("/hex-calculator/"),
    icon: "/hub-icons/hex-calculator.svg",
    credit: {
      label: "Job peer of HexCalc / hexcalc.net — rebuild, not scrape",
      href: "https://hexcalc.net/",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/hex-calculator/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/hex-calculator` },
    ],
  },
  {
    id: "pulsechain-garden",
    name: "PulseChain Garden",
    desc: "Prompt garden for Richard Heart, HEX, and PulseChain art",
    href: `${PAGES}/pulsechain-garden/`,
    credit: {
      label: "Engine: egoprry / prompt-site",
      href: "https://github.com/egoprry/prompt-site",
    },
    links: [
      { kind: "live", label: "Live", href: `${PAGES}/pulsechain-garden/` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulsechain-garden` },
    ],
  },
  {
    id: "pulse-delta-discounts",
    name: "Δ Discounts",
    desc: "Pulse Δ board — majors, memes, rotates, stake-pool backing",
    href: abs("/pulse-delta-discounts/"),
    icon: "/hub-icons/pulse-delta.svg",
    credit: {
      label: "Inspired by LookIntoMaxi Δ boards",
      href: "https://x.com/LookIntoMaxi",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/pulse-delta-discounts/") },
      {
        kind: "github",
        label: "GitHub",
        href: `${GITHUB}/pulse-delta-discounts`,
      },
    ],
  },
  {
    id: "pulse-hex-daily",
    name: "HEX daily stats",
    desc: "Day-by-day HEX stats with charts — glow when a move is huge",
    href: abs("/pulse-hex-daily/"),
    icon: "/hub-icons/pulse-hex-daily.svg",
    credit: {
      label: "Credit: HEXDailyStats / hexstats.today",
      href: "https://hexstats.today/",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/pulse-hex-daily/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulse-hex-daily` },
    ],
  },
  {
    id: "thebestchart-archive",
    name: "From the bottom",
    desc: "Live HEX / Pulse from-the-bottom chart — public market data, no tracking",
    href: abs("/thebestchart-archive/"),
    icon: "/hub-icons/from-the-bottom.svg",
    credit: {
      label: "Inspired by thebestchart.com (gone)",
      href: "https://web.archive.org/web/*/https://thebestchart.com/",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/thebestchart-archive/") },
      {
        kind: "github",
        label: "GitHub",
        href: `${GITHUB}/thebestchart-archive`,
      },
    ],
  },
  {
    id: "hexstreamers",
    name: "HEX Streamers",
    desc: "Live HEX and PulseChain streams, upcoming shows, and replays",
    href: "https://hexstreamers.com",
    icon: "/hub-icons/hexstreamers.svg",
    links: [
      { kind: "live", label: "Live", href: "https://hexstreamers.com" },
      { kind: "github", label: "GitHub", href: `${GITHUB}/HexStreamers` },
    ],
  },
  {
    id: "hex-tv-guide",
    name: "HEX TV Guide",
    desc: "Older empty-channel livestream board. Separate from HEX Streamers.",
    href: abs("/hex-tv-guide/"),
    icon: "/hub-icons/hex-tv-guide.svg",
    credit: {
      label: "Original 2021 HEXstreamers codebase",
      href: "https://github.com/togosh/hexstreamers",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/hex-tv-guide/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/hex-tv-guide` },
    ],
  },
  {
    id: "hex-channels",
    name: "Hex Channels",
    desc: "Crypto video channels as hexes. Our code. Saved public channel list.",
    href: abs("/hex-channels/"),
    links: [
      { kind: "live", label: "Live", href: abs("/hex-channels/") },
      {
        kind: "github",
        label: "GitHub",
        href: `${GITHUB}/ihelpmaybe.github.io/tree/main/hex-channels`,
      },
    ],
  },
  {
    id: "bake-hex-today",
    name: "Bake HEX Today",
    desc: "View HEX stakes and estimate future income — Ethereum and PulseChain, read-only",
    href: abs("/bake-hex-today/"),
    icon: "/hub-icons/bake-hex-today.svg",
    credit: {
      label: "Job peer of stakehex.today — rebuild, not scrape",
      href: "https://stakehex.today/",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/bake-hex-today/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/bake-hex-today` },
    ],
  },
  {
    id: "hsi-today",
    name: "HSI Today",
    desc: "Read-only HSI viewer and Hedron liquidation auctions — not HSI Watch",
    href: abs("/hsi-today/"),
    icon: "/hub-icons/hsi-today.svg",
    credit: {
      label: "Job peer of hedron.today — rebuild, not scrape",
      href: "https://hedron.today/",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/hsi-today/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/hsi-today` },
    ],
  },
];

/** Parked — not shown on the hub until ready. */
export const hiddenWorkTiles: HubTile[] = [];

export const otherTiles: HubTile[] = [
  {
    id: "pulse-alerts",
    name: "Pulse Automation",
    desc: "Your own Telegram bot — ping on big PulseX / HEX swaps",
    href: abs("/pulse-alerts/"),
    icon: "/hub-icons/kit-pulse-alerts.svg",
    links: [
      { kind: "live", label: "Live", href: abs("/pulse-alerts/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulse-alerts` },
    ],
  },
];
