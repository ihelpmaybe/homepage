/**
 * Shared ihelpmaybe footer — Hub + survey rail + Socials + X.
 * Survey rail: "<Product> survey" (that face only) · "All surveys" (hub list).
 * Host: https://ihelpmaybe.github.io/footer.js (+ footer.css · survey-by-site.json)
 *
 * Use:
 *   <div id="ihmb-footer"></div>
 *   <link rel="stylesheet" href="https://ihelpmaybe.github.io/footer.css" />
 *   <script src="https://ihelpmaybe.github.io/footer.js" defer></script>
 *
 * Or set data-ihmb-footer on <body> to auto-append a mount.
 * Optional: data-ihmb-survey="https://…" on body/#ihmb-footer overrides this-page form.
 *
 * === DO NOT TAMPER (agents) ===
 * - NEVER make hubBase() return location.origin just because the page is localhost.
 *   That 404s footer.css / social.json on every product desk and looks like a “broken footer.”
 * - Asset origin follows this script’s URL, or PUB. Hub-tree local preview needs
 *   data-ihmb-hub-preview on <html>. See FOOTER.md · .cursor/rules/footer-local-desk.mdc
 * - One shared file — do not invent per-app footer kits.
 * - After editing: bump ?v= · sync kit/footer.js · push hub · update SRI pins (hex-clout).
 */
(function () {
  const PUB = "https://ihelpmaybe.github.io";

  function wantsHubPreview() {
    try {
      return (
        document.documentElement.hasAttribute("data-ihmb-hub-preview") ||
        (document.body &&
          document.body.hasAttribute("data-ihmb-hub-preview"))
      );
    } catch (_) {
      return false;
    }
  }

  function isLoopbackHost(hostname) {
    return hostname === "127.0.0.1" || hostname === "localhost";
  }

  /**
   * Asset origin for donate/social/survey JSON, footer.css rewrite, visit pixel.
   * Derive from the footer.js script URL — NOT the page host.
   */
  function hubBase() {
    try {
      const scripts = document.getElementsByTagName("script");
      for (let i = 0; i < scripts.length; i++) {
        const src = scripts[i].src || "";
        if (!/\/footer\.js(\?|#|$)/i.test(src)) continue;
        const u = new URL(src, location.href);
        if (u.hostname === "ihelpmaybe.github.io") return PUB;
        if (isLoopbackHost(u.hostname)) {
          if (wantsHubPreview()) return u.origin;
          return PUB;
        }
        return u.origin;
      }
    } catch (_) {}
    return PUB;
  }

  /** Refuse product-port CSS/JSON even if hubBase is edited back to page origin. */
  function assetBase() {
    try {
      if (!HUB || HUB === PUB) return PUB;
      const u = new URL(HUB);
      if (isLoopbackHost(u.hostname) && !wantsHubPreview()) return PUB;
      return HUB;
    } catch (_) {
      return PUB;
    }
  }

  const HUB = hubBase();
  const ASSETS = assetBase();
  const SOCIAL_URL = ASSETS + "/social.json";
  const SURVEY_MAP_URL = ASSETS + "/survey-by-site.json";
  const FALLBACK_SURVEYS = PUB + "/surveys/";
  const FALLBACK_SOCIALS = PUB + "/socials/";
  const FALLBACK_X = "https://x.com/StakeHEX5555";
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

  function cleanSurveyHref(raw) {
    const href = String(raw || "").trim();
    if (!href) return null;
    try {
      const u = new URL(href);
      if (u.protocol !== "https:") return null;
      const host = u.hostname;
      if (
        host !== "ihelpmaybe.github.io" &&
        host !== "docs.google.com" &&
        host !== "forms.gle"
      ) {
        return null;
      }
      if (host === "docs.google.com" && u.pathname.indexOf("/forms/") !== 0) {
        return null;
      }
      return u.href;
    } catch (_) {
      return null;
    }
  }

  function attrSurveyOverride() {
    const raw =
      (document.body && document.body.getAttribute("data-ihmb-survey")) ||
      (document.getElementById("ihmb-footer") &&
        document.getElementById("ihmb-footer").getAttribute("data-ihmb-survey")) ||
      "";
    return cleanSurveyHref(raw);
  }

  function withProductPrefill(formUrl, entryId, productLabel) {
    const base = cleanSurveyHref(formUrl);
    if (!base) return null;
    const label = String(productLabel || "").trim();
    const entry = String(entryId || "").trim();
    if (!label || !entry || !/^\d+$/.test(entry)) return base;
    try {
      const u = new URL(base);
      u.searchParams.set("usp", "pp_url");
      u.searchParams.set("entry." + entry, label);
      return u.href;
    } catch (_) {
      return base;
    }
  }

  function surveyLinkLabel(productLabel) {
    const base = String(productLabel || "This page").trim() || "This page";
    if (/survey$/i.test(base)) return base;
    return base + " survey";
  }

  function productSurveyFallbackHref(slug, productLabel) {
    try {
      const u = new URL(FALLBACK_SURVEYS);
      if (slug) u.searchParams.set("face", slug);
      if (productLabel) u.searchParams.set("product", productLabel);
      return u.href;
    } catch (_) {
      return FALLBACK_SURVEYS;
    }
  }

  async function resolveSurveyRail() {
    const slug = siteSlug();
    const override = attrSurveyOverride();
    try {
      const res = await fetch(SURVEY_MAP_URL, { cache: "no-store" });
      if (!res.ok) throw new Error("survey-map");
      const data = await res.json();
      if (!data || Number(data.v) !== 1) throw new Error("survey-map-v");

      const skip = Array.isArray(data.skipSlugs) ? data.skipSlugs : [];
      const sites = data.sites && typeof data.sites === "object" ? data.sites : {};
      const siteRow = sites[slug] && typeof sites[slug] === "object" ? sites[slug] : null;
      const productLabel =
        (siteRow && siteRow.label) ||
        (data.defaultLabel ? String(data.defaultLabel) : "This page");

      let productHref = override;
      if (!productHref && siteRow && siteRow.href) {
        productHref = cleanSurveyHref(siteRow.href);
      }
      if (!productHref && data.defaultForm && skip.indexOf(slug) === -1) {
        productHref = withProductPrefill(
          data.defaultForm,
          data.prefillEntry,
          productLabel
        );
      }
      // Always show this-face survey (except skip slugs) — form URL or surveys hub face query.
      if (!productHref && skip.indexOf(slug) === -1) {
        productHref = productSurveyFallbackHref(slug, productLabel);
      }
      if (skip.indexOf(slug) !== -1 && !override) {
        productHref = null;
      }

      const moreHref = cleanSurveyHref(
        (data.more && data.more.href) || data.surveys || FALLBACK_SURVEYS
      );
      return {
        product: productHref
          ? {
              label: surveyLinkLabel(productLabel),
              href: productHref,
            }
          : null,
        more: {
          label: "All surveys",
          href: moreHref || FALLBACK_SURVEYS,
        },
      };
    } catch (_) {
      const skipped =
        slug === "hub" ||
        slug === "surveys" ||
        slug === "questionnaires" ||
        slug === "socials";
      const productHref =
        override ||
        (skipped ? null : productSurveyFallbackHref(slug, "This page"));
      return {
        product: productHref
          ? { label: surveyLinkLabel("This page"), href: productHref }
          : null,
        more: { label: "All surveys", href: FALLBACK_SURVEYS },
      };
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

  let hubNavCache = null;
  let hubNavInflight = null;

  async function loadHubNav() {
    if (hubNavCache) return hubNavCache;
    if (hubNavInflight) return hubNavInflight;
    const ctrl = new AbortController();
    const timer = setTimeout(function () {
      ctrl.abort();
    }, 2500);
    hubNavInflight = (async function () {
      try {
        const res = await fetch(ASSETS + "/hub-nav.json", {
          signal: ctrl.signal,
          cache: "no-store",
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (!data || data.v !== 1 || !Array.isArray(data.sections)) return null;
        hubNavCache = data;
        return data;
      } catch (_) {
        return null;
      } finally {
        clearTimeout(timer);
        hubNavInflight = null;
      }
    })();
    return hubNavInflight;
  }

  function findHubNavTile(data) {
    if (!data || !Array.isArray(data.sections)) return null;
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
  }

  function cleanAppHref(raw) {
    const href = String(raw || "").trim();
    if (!href) return null;
    try {
      const u = new URL(href);
      if (u.protocol !== "https:") return null;
      if (u.hostname !== "ihelpmaybe.github.io") return null;
      return u.href;
    } catch (_) {
      return null;
    }
  }

  function tileLiveHref(tile) {
    if (!tile) return null;
    const direct = cleanAppHref(tile.href);
    if (direct) return direct;
    const links = Array.isArray(tile.links) ? tile.links : [];
    for (let i = 0; i < links.length; i++) {
      const L = links[i];
      if (!L) continue;
      if (L.kind === "live" || L.kind === "demo") {
        const h = cleanAppHref(L.href);
        if (h) return h;
      }
    }
    return null;
  }

  function paintAppsNav(root, nav) {
    if (!root) return;
    const map = document.createElement("nav");
    map.className = "ihmb-footer-apps-map";
    map.setAttribute("aria-label", "All apps");

    const slug = siteSlug();
    const allHref = cleanHubUrl(
      (nav && nav.allApps) || PUB + "/#work",
      PUB + "/#work"
    );
    const grid = document.createElement("div");
    grid.className = "ihmb-footer-apps-grid";
    const seen = Object.create(null);

    if (nav && Array.isArray(nav.sections)) {
      for (let s = 0; s < nav.sections.length; s++) {
        const section = nav.sections[s];
        if (!section) continue;
        const tiles = Array.isArray(section.tiles) ? section.tiles : [];
        for (let i = 0; i < tiles.length; i++) {
          const tile = tiles[i];
          const href = tileLiveHref(tile);
          if (!href || seen[href]) continue;
          seen[href] = true;
          const a = document.createElement("a");
          a.className = "ihmb-footer-apps-item";
          a.href = href;
          a.rel = "noopener";
          a.textContent = String(tile.name || tile.id || "App").trim() || "App";
          if (slug && tile.visitSlug && tile.visitSlug === slug) {
            a.setAttribute("aria-current", "page");
          }
          grid.appendChild(a);
        }
      }
    }

    const allA = document.createElement("a");
    allA.className = "ihmb-footer-apps-item ihmb-footer-apps-all";
    allA.href = allHref;
    allA.rel = "noopener";
    allA.textContent = "All on Hub";
    grid.appendChild(allA);
    map.appendChild(grid);
    root.appendChild(map);
  }

  async function resolveSocial() {
    try {
      const res = await fetch(SOCIAL_URL, { cache: "no-store" });
      if (!res.ok) throw new Error("social");
      const data = await res.json();
      return {
        hub: cleanHubUrl((data && data.hub) || PUB + "/", PUB + "/"),
        surveys: cleanHubUrl((data && data.surveys) || FALLBACK_SURVEYS, FALLBACK_SURVEYS),
        socials: cleanSocialsUrl((data && data.socials) || (data && data.chats)),
        xUrl: cleanXUrl((data && data.x && data.x.url) || FALLBACK_X),
        xHandle: (data && data.x && data.x.handle) || "@StakeHEX5555",
      };
    } catch (_) {
      return {
        hub: PUB + "/",
        surveys: FALLBACK_SURVEYS,
        socials: FALLBACK_SOCIALS,
        xUrl: FALLBACK_X,
        xHandle: "@StakeHEX5555",
      };
    }
  }

  function cssHref() {
    // Local script (hub preview or desk vendor) → CSS beside that script.
    // CDN script → live hub CSS. Never rewrite a local desk onto a stale CDN sheet mid-preview.
    try {
      const scripts = document.getElementsByTagName("script");
      for (let i = 0; i < scripts.length; i++) {
        const src = scripts[i].src || "";
        if (!/\/footer\.js(\?|#|$)/i.test(src)) continue;
        const u = new URL(src, location.href);
        if (isLoopbackHost(u.hostname)) {
          return u.href.replace(/footer\.js(\?[^#]*)?(#.*)?$/i, "footer.css?v=28");
        }
        if (u.hostname === "ihelpmaybe.github.io") {
          return PUB + "/footer.css?v=28";
        }
      }
    } catch (_) {}
    return ASSETS + "/footer.css?v=28";
  }

  function ensureCss() {
    const href = cssHref();
    const links = document.querySelectorAll('link[rel="stylesheet"][href*="footer.css"]');
    if (links.length) {
      for (let i = 0; i < links.length; i++) {
        links[i].href = href;
        if (i === 0) links[i].id = links[i].id || "ihmb-footer-css";
      }
      return;
    }
    if (document.getElementById("ihmb-footer-css")) return;
    const link = document.createElement("link");
    link.id = "ihmb-footer-css";
    link.rel = "stylesheet";
    link.href = href;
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

  async function paint(root) {
    ensureCss();
    const social = await resolveSocial();
    const surveyRail = await resolveSurveyRail();
    const nav = await loadHubNav();
    const tile = findHubNavTile(nav);
    root.className = "ihmb-footer";
    root.setAttribute("role", "contentinfo");
    root.innerHTML =
      '<span class="ihmb-footer-start">' +
      '<span class="ihmb-footer-downloads" hidden></span>' +
      "</span>" +
      '<span class="ihmb-footer-cluster">' +
      '<a class="ihmb-footer-link ihmb-footer-hub" rel="noopener">Hub</a>' +
      '<span class="ihmb-footer-survey-rail" aria-label="Surveys"></span>' +
      '<a class="ihmb-footer-link ihmb-footer-socials" rel="noopener">Socials</a>' +
      '<a class="ihmb-footer-link ihmb-footer-x" target="_blank" rel="noopener noreferrer">X</a>' +
      "</span>";

    const hubA = root.querySelector(".ihmb-footer-hub");
    const rail = root.querySelector(".ihmb-footer-survey-rail");
    const socialsA = root.querySelector(".ihmb-footer-socials");
    const xA = root.querySelector(".ihmb-footer-x");
    const downloads = root.querySelector(".ihmb-footer-downloads");
    const start = root.querySelector(".ihmb-footer-start");

    hubA.href = (social && social.hub) || PUB + "/";
    socialsA.href = social.socials;
    xA.href = social.xUrl;
    xA.textContent = "X";
    xA.setAttribute("title", social.xHandle);
    paintAppsNav(root, nav);

    if (rail && surveyRail) {
      if (surveyRail.product && surveyRail.product.href) {
        const productA = document.createElement("a");
        productA.className =
          "ihmb-footer-link ihmb-footer-product-survey";
        productA.rel = "noopener noreferrer";
        productA.target = "_blank";
        productA.href = surveyRail.product.href;
        productA.textContent =
          surveyRail.product.label || "This page survey";
        productA.setAttribute("title", "Survey for this page");
        rail.appendChild(productA);
      }
      const moreA = document.createElement("a");
      moreA.className = "ihmb-footer-link ihmb-footer-surveys";
      moreA.rel = "noopener";
      moreA.href =
        (surveyRail.more && surveyRail.more.href) ||
        social.surveys ||
        FALLBACK_SURVEYS;
      moreA.textContent = "All surveys";
      moreA.setAttribute("title", "All surveys");
      rail.appendChild(moreA);
    }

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
        a.className =
          "ihmb-footer-link" +
          (kind === "github" ? " ihmb-footer-github" : "");
        a.rel = "noopener noreferrer";
        a.target = "_blank";
        a.href = href;
        a.textContent = link.label || (kind === "github" ? "GitHub" : kind);
        downloads.appendChild(a);
        any = true;
      }
      if (any) downloads.hidden = false;
    }
    if (start && downloads && downloads.hidden) {
      start.setAttribute("hidden", "");
    } else if (start) {
      start.removeAttribute("hidden");
    }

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
    [/^\/pulse-me\/?/, "pulse-me"],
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
    // Legacy misnamed path only — product is Pulse Perch (/pulse-perch/). Not a brand.
    [/^\/pulse-perch-everywhere\/?/, "perch"],
    [/^\/pulse-perch\/?/, "perch"],
    [/^\/pulsechain-garden\/?/, "garden"],
    [/^\/hex-tv-guide\/?/, "guide"],
    [/^\/thebestchart-archive\/?/, "chart"],
    [/^\/bake-hex-today\/?/, "bake-hex-today"],
    [/^\/hsi-today\/?/, "hsi-today"],
    [/^\/hex-calculator\/?/, "hex-calculator"],
    [/^\/hex-clout\/?/, "hex-clout"],
    [/^\/pulse-stats\/?/, "pulse-stats"],
    [/^\/bubbles\/?/, "bubbles"],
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
      load(ASSETS + "/js/visit-pixel.js?v=4", { "data-site": site });
    }
    if (window.IHMB_VISITS) {
      loadPixel();
      return;
    }
    const cfg = load(ASSETS + "/js/visits-config.js?v=4");
    cfg.onload = loadPixel;
    cfg.onerror = loadPixel;
  }

  function boot() {
    try {
      if (HUB !== ASSETS) {
        console.warn(
          "[ihmb-footer] refused product-loopback asset origin",
          HUB,
          "→",
          ASSETS,
          "(FOOTER.md · do not set hubBase to page origin)"
        );
      }
    } catch (_) {}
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
