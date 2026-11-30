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

export const workTiles: HubTile[] = [
  {
    id: "pulse-perch",
    name: "Pulse Perch",
    desc: "Trezor wallet face for Pulse — bag, send, swap, WalletConnect",
    href: `${PAGES}/pulse-trezor/`,
    icon: "/hub-icons/perch-icon.svg",
    links: [
      { kind: "live", label: "Live", href: `${PAGES}/pulse-trezor/` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulse-trezor` },
    ],
  },
  {
    id: "pulse-portfolio",
    name: "Pulse Portfolio",
    desc: "Multi-wallet HEX/PLS watch — the desk runs on your PC. This page is a peek (no API on Pages).",
    href: abs("/pulse-portfolio/"),
    icon: "/hub-icons/pulse-portfolio.svg",
    links: [
      { kind: "peek", label: "Peek", href: abs("/pulse-portfolio/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulse-portfolio` },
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
    id: "pulse-emblem",
    name: "Pulse Emblem",
    desc: "Design a layered emblem and export the PNG. No wallet and no on-chain mint yet.",
    href: abs("/pulse-emblem/"),
    icon: "/hub-icons/pulse-emblem.png",
    credit: {
      label: "Template: Black Ops 2 Emblem Editor",
      href: "https://github.com/505e06b2/Black-Ops-2-Emblem-Editor",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/pulse-emblem/") },
    ],
  },
  {
    id: "pulse-emblem",
    name: "Pulse Emblem",
    desc: "Design a layered emblem and export the PNG. No wallet and no on-chain mint yet.",
    href: abs("/pulse-emblem/"),
    icon: "/hub-icons/pulse-emblem.png",
    credit: {
      label: "Template: Black Ops 2 Emblem Editor",
      href: "https://github.com/505e06b2/Black-Ops-2-Emblem-Editor",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/pulse-emblem/") },
    ],
  },
  {
    id: "pulsetext",
    name: "PulseTEXT",
    desc: "Tip on Pulse and send a spoken line. Peek until config.js points at your tip relay — the repo ships that box empty.",
    href: abs("/pulsetext/"),
    links: [
      { kind: "peek", label: "Peek", href: abs("/pulsetext/") },
      { kind: "github", label: "GitHub", href: `${GITHUB}/PulseTEXT-front` },
    ],
  },
  {
    id: "tip-wallet",
    name: "Tip wallet",
    desc: "Android Pulse wallet — scan pay QRs, send, swap at 0% fee",
    href: `${GITHUB}/Tip-wallet/releases`,
    icon: "/hub-icons/tip-wallet-purple.svg",
    links: [
      { kind: "apk", label: "APK", href: `${GITHUB}/Tip-wallet/releases` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/Tip-wallet` },
    ],
  },
  {
    id: "just-the-tip",
    name: "Just The Tip",
    desc: "Local tip-to-buzz for Lovense / Intiface — no accounts, no keys",
    href: `${PAGES}/Just-The-Tip/`,
    icon: "/hub-icons/just-the-tip-app.png",
    links: [
      { kind: "live", label: "Live", href: `${PAGES}/Just-The-Tip/` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/Just-The-Tip` },
    ],
  },
  {
    id: "lovense-emu",
    name: "lovense-emu",
    desc: "Fake Lovense toy for testing tip-to-buzz without hardware",
    href: `${PAGES}/Just-The-Tip/`,
    links: [
      { kind: "live", label: "Live", href: `${PAGES}/Just-The-Tip/` },
      { kind: "github", label: "GitHub", href: `${GITHUB}/lovense-emu` },
    ],
  },
  {
    id: "free-super-chat",
    name: "Free Super chat",
    desc: "Desktop Super Chat with 0% cut — download the build",
    href: `${GITHUB}/Free-Super-chat`,
    links: [
      {
        kind: "releases",
        label: "Releases",
        href: `${GITHUB}/Free-Super-chat/releases`,
      },
      { kind: "github", label: "GitHub", href: `${GITHUB}/Free-Super-chat` },
    ],
  },
];

export const cloneTiles: HubTile[] = [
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
    id: "pulse-hex-daily",
    name: "HEX daily stats",
    desc: "Day-by-day HEX stats with charts — glow when a move is huge",
    href: abs("/pulse-hex-daily/"),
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
    id: "hex-tv-guide",
    name: "HEX TV Guide",
    desc: "Community livestream board — starts empty, add the channels you want",
    href: abs("/hex-tv-guide/"),
    credit: {
      label: "Inspired by HEXstreamers (gone)",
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
        href: "https://github.com/ihelpmaybe/ihelpmaybe.github.io/tree/main/hex-channels",
      },
    ],
  },
];

/** Parked — not shown on the hub until ready. */
export const hiddenWorkTiles: HubTile[] = [
  {
    id: "pulse-delta-discounts",
    name: "Δ Discounts",
    desc: "Pulse Δ board — majors, memes, rotates, stake-pool backing",
    href: abs("/pulse-delta-discounts/"),
    links: [
      { kind: "live", label: "Live", href: abs("/pulse-delta-discounts/") },
      {
        kind: "github",
        label: "GitHub",
        href: `${GITHUB}/pulse-delta-discounts`,
      },
    ],
  },
];

export const otherTiles: HubTile[] = [
  {
    id: "pulse-hex-stake-analyzer",
    name: "HEX Stake Analyzer",
    desc: "Paste wallets — read pHEX/eHEX stakes, HSI, and HTT",
    href: abs("/pulse-hex-stake-analyzer/"),
    credit: {
      label: "Based on Hex Stake Analyzer",
      href: "https://github.com/hexstakeanalyzer/Hex-Stake-Analyzer",
    },
    links: [
      { kind: "live", label: "Live", href: abs("/pulse-hex-stake-analyzer/") },
      {
        kind: "github",
        label: "GitHub",
        href: `${GITHUB}/pulse-hex-stake-analyzer`,
      },
    ],
  },
  {
    id: "pulse-alerts",
    name: "Pulse alerts",
    desc: "Your own Telegram bot — ping on big PulseX / HEX swaps",
    href: `${GITHUB}/pulse-alerts`,
    links: [
      { kind: "github", label: "GitHub", href: `${GITHUB}/pulse-alerts` },
    ],
  },
];
