/**
 * Shared ihelpmaybe footer — tip jar + Hub + Surveys + Socials + X.
 * Host: https://ihelpmaybe.github.io/footer.js (+ footer.css)
 *
 * Use:
 *   <div id="ihmb-footer"></div>
 *   <link rel="stylesheet" href="https://ihelpmaybe.github.io/footer.css" />
 *   <script src="https://ihelpmaybe.github.io/footer.js" defer></script>
 *
 * Or set data-ihmb-footer on <body> to auto-append a mount.
 */
(function () {
  const HUB = "https://ihelpmaybe.github.io";
  const DONATE_URL = HUB + "/donate.json";
  const SOCIAL_URL = HUB + "/social.json";
  const FALLBACK_ADDR = "0x64fB4919D9336a059cbD5F4428E319d0F232F64d";
  const FALLBACK_LABEL = "Donate (PLS / PulseChain)";
  const FALLBACK_SURVEYS = HUB + "/surveys/";
  const FALLBACK_SOCIALS = HUB + "/socials/";
  const FALLBACK_X = "https://x.com/StakeHEX5555";
  const PUBKEY_B64 = "MCowBQYDK2VwAyEAL0vlzfs/pP7qrgq3K61S1MisC0YCCSTJuiOrrVXlw2w=";
  const ADDR_RE = /^0x[a-fA-F0-9]{40}$/;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const SEEN_KEY = "ihmb-donate-updated";

  function shortAddr(addr) {
    if (!addr || addr.length < 12) return addr || "—";
    return addr.slice(0, 6) + "…" + addr.slice(-4);
  }

  function b64ToU8(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function dateOk(updated) {
    if (!DATE_RE.test(updated)) return false;
    const t = Date.parse(updated + "T00:00:00Z");
    if (!Number.isFinite(t) || t > Date.now() + 2 * 86_400_000) return false;
    try {
      const prev = localStorage.getItem(SEEN_KEY);
      if (prev && updated < prev) return false;
    } catch (_) {}
    return true;
  }

  function cleanHubUrl(raw, fallback) {
    const href = String(raw || "").trim();
    if (!href) return fallback;
    try {
      const u = new URL(href);
      if (u.protocol !== "https:") return fallback;
      if (u.hostname !== "ihelpmaybe.github.io") return fallback;
      return u.href;
    } catch (_) {
      return fallback;
    }
  }

  function cleanSocialsUrl(raw) {
    return cleanHubUrl(raw, FALLBACK_SOCIALS);
  }

  function cleanXUrl(raw) {
    const href = String(raw || "").trim();
    if (!href) return FALLBACK_X;
    try {
      const u = new URL(href);
      if (u.protocol !== "https:") return FALLBACK_X;
      if (u.hostname !== "x.com" && u.hostname !== "twitter.com") return FALLBACK_X;
      return u.href;
    } catch (_) {
      return FALLBACK_X;
    }
  }

  function cleanDownloadHref(raw, kind) {
    const href = String(raw || "").trim();
    if (!href) return null;
    try {
      const u = new URL(href);
      if (u.protocol !== "https:") return null;
      if (kind === "github" || kind === "apk" || kind === "releases") {
        if (u.hostname !== "github.com" && u.hostname !== "ihelpmaybe.github.io") {
          return null;
        }
        return u.href;
      }
      if (u.hostname !== "ihelpmaybe.github.io" && u.hostname !== "github.com") {
        return null;
      }
      return u.href;
    } catch (_) {
      return null;
    }
  }

  async function resolveHubNavTile() {
    const ctrl = new AbortController();
    const timer = setTimeout(function () {
      ctrl.abort();
    }, 2500);
    try {
      const res = await fetch(HUB + "/hub-nav.json", {
        signal: ctrl.signal,
        cache: "no-store",
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data || data.v !== 1 || !Array.isArray(data.sections)) return null;
      const slug = siteSlug();
      const path = (location.pathname || "/").replace(/\/index\.html$/i, "/");
      for (let s = 0; s < data.sections.length; s++) {
        const tiles = data.sections[s].tiles || [];
        for (let i = 0; i < tiles.length; i++) {
          const t = tiles[i];
          if (!t) continue;
          if (slug && t.visitSlug === slug) return t;
          const paths = Array.isArray(t.paths) ? t.paths : [];
          for (let p = 0; p < paths.length; p++) {
            const cand = String(paths[p] || "");
            if (!cand) continue;
            if (path === cand || path.indexOf(cand) === 0) return t;
          }
        }
      }
      return null;
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function verifyDonateSig(v, updated, address, label, sigB64) {
    if (!globalThis.crypto || !crypto.subtle) return false;
    try {
      const key = await crypto.subtle.importKey(
        "spki",
        b64ToU8(PUBKEY_B64),
        { name: "Ed25519" },
        false,
        ["verify"]
      );
      const msg = new TextEncoder().encode(
        "v" + v + "\n" + updated + "\n" + address.toLowerCase() + "\n" + label
      );
      return crypto.subtle.verify("Ed25519", key, b64ToU8(sigB64), msg);
    } catch (_) {
      return false;
    }
  }

  async function resolveDonate() {
    const ctrl = new AbortController();
    const timer = setTimeout(function () {
      ctrl.abort();
    }, 2500);
    try {
      const res = await fetch(DONATE_URL, {
        signal: ctrl.signal,
        cache: "no-store",
      });
      if (!res.ok) {
        return { label: FALLBACK_LABEL, address: FALLBACK_ADDR };
      }
      const data = await res.json();
      const v = Number(data && data.v != null ? data.v : 0);
      const updated = String((data && data.updated) || "");
      const sig = String((data && data.sig) || "");
      const address =
        (data && data.pulse && data.pulse.address) ||
        (data && data.address) ||
        "";
      const label =
        (data && data.pulse && data.pulse.label) ||
        (data && data.label) ||
        FALLBACK_LABEL;
      if (v !== 1 || !sig || !ADDR_RE.test(address) || !dateOk(updated)) {
        return { label: FALLBACK_LABEL, address: FALLBACK_ADDR };
      }
      if (!(await verifyDonateSig(v, updated, address, label, sig))) {
        return { label: FALLBACK_LABEL, address: FALLBACK_ADDR };
      }
      try {
        const prev = localStorage.getItem(SEEN_KEY);
        if (!prev || updated > prev) localStorage.setItem(SEEN_KEY, updated);
      } catch (_) {}
      return { label: label, address: address };
    } catch (_) {
      return { label: FALLBACK_LABEL, address: FALLBACK_ADDR };
    } finally {
      clearTimeout(timer);
    }
  }

  async function resolveSocial() {
    try {
      const res = await fetch(SOCIAL_URL, { cache: "no-store" });
      if (!res.ok) throw new Error("social");
      const data = await res.json();
      return {
        hub: cleanHubUrl((data && data.hub) || HUB + "/", HUB + "/"),
        surveys: cleanHubUrl((data && data.surveys) || FALLBACK_SURVEYS, FALLBACK_SURVEYS),
        socials: cleanSocialsUrl((data && data.socials) || (data && data.chats)),
        xUrl: cleanXUrl((data && data.x && data.x.url) || FALLBACK_X),
        xHandle: (data && data.x && data.x.handle) || "@StakeHEX5555",
      };
    } catch (_) {
      return {
        hub: HUB + "/",
        surveys: FALLBACK_SURVEYS,
        socials: FALLBACK_SOCIALS,
        xUrl: FALLBACK_X,
        xHandle: "@StakeHEX5555",
      };
    }
  }

  function ensureCss() {
    if (document.getElementById("ihmb-footer-css")) return;
    const link = document.createElement("link");
    link.id = "ihmb-footer-css";
    link.rel = "stylesheet";
    link.href = HUB + "/footer.css?v=8";
    document.head.appendChild(link);
  }

  function mountEl() {
    let el = document.getElementById("ihmb-footer");
    if (el) return el;
    if (document.body && document.body.hasAttribute("data-ihmb-footer")) {
      el = document.createElement("div");
      el.id = "ihmb-footer";
      document.body.appendChild(el);
      return el;
    }
    return null;
  }

  function wantsDonate(root) {
    if (!root) return true;
    if (root.hasAttribute("data-ihmb-no-donate")) return false;
    if (document.body && document.body.hasAttribute("data-ihmb-no-donate")) return false;
    return true;
  }

  async function paint(root) {
    ensureCss();
    const showDonate = wantsDonate(root);
    const social = await resolveSocial();
    const tip = showDonate ? await resolveDonate() : null;
    const tile = await resolveHubNavTile();
    root.className = "ihmb-footer";
    root.setAttribute("role", "contentinfo");
    root.innerHTML =
      (showDonate
        ? '<span class="ihmb-footer-label"></span>' +
          '<code class="ihmb-footer-addr"></code>' +
          '<button type="button" class="ihmb-footer-copy">Copy</button>'
        : "") +
      '<a class="ihmb-footer-link ihmb-footer-hub" rel="noopener">Hub</a>' +
      '<a class="ihmb-footer-link ihmb-footer-surveys" rel="noopener">Surveys</a>' +
      '<a class="ihmb-footer-link ihmb-footer-socials" rel="noopener">Socials</a>' +
      '<a class="ihmb-footer-link ihmb-footer-x" target="_blank" rel="noopener noreferrer">X</a>' +
      '<span class="ihmb-footer-downloads" hidden></span>';

    const hubA = root.querySelector(".ihmb-footer-hub");
    const surveysA = root.querySelector(".ihmb-footer-surveys");
    const socialsA = root.querySelector(".ihmb-footer-socials");
    const xA = root.querySelector(".ihmb-footer-x");
    const downloads = root.querySelector(".ihmb-footer-downloads");

    hubA.href = (social && social.hub) || HUB + "/";
    surveysA.href = social.surveys;
    socialsA.href = social.socials;
    xA.href = social.xUrl;
    xA.textContent = "X";
    xA.setAttribute("title", social.xHandle);

    if (tile && Array.isArray(tile.links) && downloads) {
      const kinds = ["github", "apk", "releases", "peek"];
      let any = false;
      for (let k = 0; k < kinds.length; k++) {
        const kind = kinds[k];
        const link = tile.links.find(function (L) {
          return L && L.kind === kind;
        });
        if (!link) continue;
        const href = cleanDownloadHref(link.href, kind);
        if (!href) continue;
        const a = document.createElement("a");
        a.className = "ihmb-footer-link";
        a.rel = "noopener noreferrer";
        a.target = "_blank";
        a.href = href;
        a.textContent = link.label || kind;
        downloads.appendChild(a);
        any = true;
      }
      if (any) downloads.hidden = false;
    }

    if (!showDonate || !tip) return;

    const labelEl = root.querySelector(".ihmb-footer-label");
    const addrEl = root.querySelector(".ihmb-footer-addr");
    const copyBtn = root.querySelector(".ihmb-footer-copy");
    labelEl.textContent = tip.label;
    addrEl.textContent = shortAddr(tip.address);
    addrEl.setAttribute("title", tip.address);
    copyBtn.addEventListener("click", function () {
      navigator.clipboard.writeText(tip.address).then(
        function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () {
            copyBtn.textContent = "Copy";
          }, 1600);
        },
        function () {}
      );
    });
  }

  /** Path → visit slug. data-ihmb-site on body/#ihmb-footer wins. */
  const PATH_SITES = [
    [/^\/socials\/?/, "socials"],
    [/^\/pulse-hex-daily\/?/, "pulse-hex-daily"],
    [/^\/pulse-heartbeat\/?/, "pulse-heartbeat"],
    [/^\/pulsetext\/?/, "free-super-chat"],
    [/^\/surveys\/?/, "surveys"],
    [/^\/questionnaires\/?/, "questionnaires"],
    [/^\/tip-wallet\/?/, "tip"],
    [/^\/tip\/?/, "tip"],
    [/^\/free-super-chat\/?/, "free-super-chat"],
    [/^\/hex-channels\/?/, "hex-channels"],
    [/^\/pulse-delta-discounts\/?/, "delta"],
    [/^\/hex-watch\/?/, "hex-watch"],
    [/^\/HSI-watch\/?/i, "hsi-watch"],
    [/^\/pulse-alerts\/?/, "pulse-alerts"],
    [/^\/start\/?/, "ihmb-start"],
    [/^\/pulse-sandbox\/?/, "sandbox"],
    [/^\/hearts-archive\/?/, "hearts"],
    [/^\/hearts\/?/, "hearts"],
    [/^\/chain-brief\/?/, "chain-brief"],
    [/^\/SellHEX\/?/i, "sellhex"],
    [/^\/Just-The-Tip\/?/, "just-the-tip"],
    [/^\/just-the-tip\/?/, "just-the-tip"],
    [/^\/pulsetape\/?/, "pulsetape"],
    [/^\/hex-sim\/?/, "hex-sim"],
    [/^\/pls-eth-viz\/?/, "pulse-heartbeat"],
    [/^\/policy\/?/, "policy"],
    [/^\/support\/about-crypto\/?/, "about-crypto"],
    [/^\/chats\/?/, "socials"],
    [/^\/lovense-emu\/?/, "just-the-tip"],
    [/^\/pulse-trezor\/?/, "perch"],
    [/^\/pulse-perch-everywhere\/?/, "perch"],
    [/^\/pulse-perch\/?/, "perch"],
    [/^\/analytics\/?/, ""], // don't count the rollup page
  ];

  function siteSlug() {
    const el =
      document.body ||
      document.documentElement ||
      document.getElementById("ihmb-footer");
    const attr =
      (document.body && document.body.getAttribute("data-ihmb-site")) ||
      (document.getElementById("ihmb-footer") &&
        document.getElementById("ihmb-footer").getAttribute("data-ihmb-site")) ||
      "";
    if (attr) return String(attr).trim().toLowerCase().slice(0, 32);
    const path = (location.pathname || "/").replace(/\/index\.html$/i, "/");
    if (path === "/" || path === "") return "hub";
    for (let i = 0; i < PATH_SITES.length; i++) {
      if (PATH_SITES[i][0].test(path)) return PATH_SITES[i][1];
    }
    const chunk = path
      .replace(/^\/+|\/+$/g, "")
      .split("/")[0]
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .slice(0, 32);
    return chunk || "hub";
  }

  function ensureVisitPixel() {
    if (window.__ihmbVisitPixel) return;
    const site = siteSlug();
    if (!site) return;
    window.__ihmbVisitPixel = true;
    function load(src, attrs) {
      const s = document.createElement("script");
      s.src = src;
      s.defer = true;
      if (attrs) {
        Object.keys(attrs).forEach(function (k) {
          s.setAttribute(k, attrs[k]);
        });
      }
      document.head.appendChild(s);
      return s;
    }
    function loadPixel() {
      load(HUB + "/js/visit-pixel.js?v=4", { "data-site": site });
    }
    if (window.IHMB_VISITS) {
      loadPixel();
      return;
    }
    const cfg = load(HUB + "/js/visits-config.js?v=4");
    cfg.onload = loadPixel;
    cfg.onerror = loadPixel;
  }

  function boot() {
    const root = mountEl();
    if (!root) return;
    paint(root);
    ensureVisitPixel();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.ihmbFooter = { refresh: boot };
})();
