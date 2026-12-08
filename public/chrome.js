/**
 * Shared ihelpmaybe chrome — slim bar + Browse directory.
 * Host: https://ihelpmaybe.github.io/chrome.js (+ chrome.css, hub-nav.json)
 *
 * Mount (optional bar):
 *   <div id="ihmb-chrome" data-native-nav></div>
 *   <link rel="stylesheet" href="…/chrome.css?v=1" />
 *   <script src="…/chrome.js?v=1" defer></script>
 *
 * Flags: data-ihmb-no-chrome · data-ihmb-site (visitSlug)
 * API: window.IHMB_CHROME.openBrowse(sectionId?) · closeBrowse()
 */
(function () {
  const PUB = "https://ihelpmaybe.github.io";
  function kitBase() {
    try {
      const host = location.hostname;
      if (host === "127.0.0.1" || host === "localhost") return location.origin;
      if (host === "ihelpmaybe.github.io") return PUB;
    } catch (_) {}
    return PUB;
  }
  const KIT = kitBase();
  const HUB = PUB;
  const NAV_URL = KIT + "/hub-nav.json";
  const CSS_HREF = KIT + "/chrome.css?v=1";
  const FETCH_MS = 3500;
  const MAX_TILES = 200;

  let navData = null;
  let browseOpen = false;
  let lastFocus = null;
  let activeSection = "work";
  let searchQ = "";
  let barEl = null;
  let dialogEl = null;

  function sanitizeHref(raw, kind) {
    const href = String(raw || "").trim();
    if (!href) return null;
    try {
      const u = new URL(href, HUB);
      if (u.protocol !== "https:") return null;
      if (kind === "x") {
        if (u.hostname !== "x.com" && u.hostname !== "twitter.com") return null;
        return u.href;
      }
      if (kind === "github") {
        if (u.hostname !== "github.com") return null;
        return u.href;
      }
      if (u.hostname === "ihelpmaybe.github.io") return u.href;
      if (u.hostname === "github.com") return u.href;
      return null;
    } catch (_) {
      return null;
    }
  }

  function ensureCss() {
    if (document.getElementById("ihmb-chrome-css")) return;
    const link = document.createElement("link");
    link.id = "ihmb-chrome-css";
    link.rel = "stylesheet";
    link.href = CSS_HREF;
    document.head.appendChild(link);
  }

  function siteSlug() {
    const attr =
      (document.body && document.body.getAttribute("data-ihmb-site")) ||
      (document.getElementById("ihmb-footer") &&
        document.getElementById("ihmb-footer").getAttribute("data-ihmb-site")) ||
      (document.getElementById("ihmb-chrome") &&
        document.getElementById("ihmb-chrome").getAttribute("data-ihmb-site")) ||
      "";
    if (attr) return String(attr).trim().toLowerCase().slice(0, 32);
    const path = normalizePath(location.pathname || "/");
    if (path === "/") return "hub";
    if (!navData) return "";
    for (const sec of navData.sections || []) {
      for (const tile of sec.tiles || []) {
        if ((tile.paths || []).some((p) => pathMatches(path, p))) {
          return tile.visitSlug || tile.id;
        }
      }
    }
    return "";
  }

  function normalizePath(p) {
    let out = String(p || "/").replace(/\/index\.html$/i, "/");
    if (!out.startsWith("/")) out = "/" + out;
    if (out.length > 1 && !out.endsWith("/")) out += "/";
    return out;
  }

  function pathMatches(path, candidate) {
    const a = normalizePath(path);
    const b = normalizePath(candidate);
    return a === b || a.startsWith(b);
  }

  function wantsChromeBar() {
    if (document.body && document.body.hasAttribute("data-ihmb-no-chrome")) {
      return false;
    }
    const path = normalizePath(location.pathname || "/");
    if (path === "/") return false;
    const slug = siteSlug();
    if (slug === "hub") return false;
    const noChrome = new Set([
      "sandbox",
      "sellhex",
      "hex-watch",
      "hsi-watch",
      "garden",
      "hex-com",
      "pulsechain-com",
    ]);
    if (noChrome.has(slug)) return false;
    return true;
  }

  function findCurrentTile() {
    if (!navData) return null;
    const slug = siteSlug();
    const path = normalizePath(location.pathname || "/");
    for (const sec of navData.sections || []) {
      for (const tile of sec.tiles || []) {
        if (slug && tile.visitSlug === slug) return tile;
        if ((tile.paths || []).some((p) => pathMatches(path, p))) return tile;
      }
    }
    return null;
  }

  async function loadNav() {
    if (navData) return navData;
    const ctrl = new AbortController();
    const timer = setTimeout(function () {
      ctrl.abort();
    }, FETCH_MS);
    try {
      const res = await fetch(NAV_URL, { signal: ctrl.signal, cache: "no-store" });
      if (!res.ok) throw new Error("nav");
      const data = await res.json();
      if (!data || data.v !== 1 || !Array.isArray(data.sections)) {
        throw new Error("schema");
      }
      let count = 0;
      data.sections = data.sections.slice(0, 8).map(function (sec) {
        const tiles = Array.isArray(sec.tiles) ? sec.tiles : [];
        const kept = [];
        for (let i = 0; i < tiles.length && count < MAX_TILES; i++) {
          const t = tiles[i];
          if (!t || !t.id || !t.name) continue;
          const href = sanitizeHref(t.href, "hub") || sanitizeHref(t.href, "github");
          if (!href) continue;
          const links = [];
          for (const L of Array.isArray(t.links) ? t.links : []) {
            const kind = String((L && L.kind) || "");
            const lh =
              sanitizeHref(L && L.href, kind === "github" ? "github" : "hub") ||
              sanitizeHref(L && L.href, "github");
            if (!lh) continue;
            links.push({
              kind: kind,
              label: String((L && L.label) || kind).slice(0, 24),
              href: lh,
            });
          }
          kept.push({
            id: String(t.id).slice(0, 64),
            visitSlug: String(t.visitSlug || t.id).slice(0, 32),
            paths: Array.isArray(t.paths)
              ? t.paths.map(function (p) {
                  return String(p).slice(0, 120);
                })
              : [],
            name: String(t.name).slice(0, 80),
            desc: String(t.desc || "").slice(0, 200),
            href: href,
            icon: t.icon ? String(t.icon).slice(0, 200) : null,
            links: links,
            sectionId: String(sec.id || "").slice(0, 32),
          });
          count++;
        }
        return {
          id: String(sec.id || "").slice(0, 32),
          label: String(sec.label || sec.id || "").slice(0, 40),
          tiles: kept,
        };
      });
      navData = data;
      return navData;
    } catch (_) {
      navData = {
        v: 1,
        hub: HUB + "/",
        allApps: HUB + "/#work",
        sections: [],
      };
      return navData;
    } finally {
      clearTimeout(timer);
    }
  }

  function iconUrl(icon) {
    if (!icon) return null;
    if (/^https?:\/\//i.test(icon)) return sanitizeHref(icon, "hub");
    if (icon.charAt(0) === "/") return HUB + icon;
    return null;
  }

  function measureChrome() {
    if (!barEl || barEl.hidden) {
      document.documentElement.style.setProperty("--ihmb-chrome-h", "0px");
      document.documentElement.classList.remove("ihmb-chrome-on");
      return;
    }
    const h = Math.ceil(barEl.getBoundingClientRect().height) || 40;
    document.documentElement.style.setProperty("--ihmb-chrome-h", h + "px");
    document.documentElement.classList.add("ihmb-chrome-on");
  }

  function mountBar() {
    if (!wantsChromeBar()) {
      if (barEl) {
        barEl.hidden = true;
        measureChrome();
      }
      return;
    }
    ensureCss();
    barEl = document.getElementById("ihmb-chrome");
    if (!barEl) {
      barEl = document.createElement("div");
      barEl.id = "ihmb-chrome";
      document.body.insertBefore(barEl, document.body.firstChild);
    }
    barEl.setAttribute("data-native-nav", "");
    barEl.setAttribute("role", "banner");
    barEl.className = "ihmb-chrome";
    barEl.hidden = false;
    barEl.replaceChildren();

    const brand = document.createElement("a");
    brand.className = "ihmb-chrome-brand";
    brand.href = HUB + "/";
    brand.setAttribute("aria-label", "ihelpmaybe home");
    const mark = document.createElement("span");
    mark.className = "ihmb-chrome-mark";
    mark.setAttribute("aria-hidden", "true");
    const brandTxt = document.createElement("span");
    brandTxt.textContent = "ihelpmaybe";
    brand.appendChild(mark);
    brand.appendChild(brandTxt);

    const here = document.createElement("div");
    here.className = "ihmb-chrome-here";
    const tile = findCurrentTile();
    if (tile) {
      here.appendChild(document.createTextNode("You are here · "));
      const strong = document.createElement("strong");
      strong.textContent = tile.name;
      here.appendChild(strong);
    } else {
      here.textContent = "ihelpmaybe tools";
    }

    const actions = document.createElement("div");
    actions.className = "ihmb-chrome-actions";

    const wide = document.createElement("div");
    wide.className = "ihmb-chrome-wide";
    const surveys = document.createElement("a");
    surveys.className = "ihmb-chrome-link";
    surveys.href = HUB + "/surveys/";
    surveys.textContent = "Surveys";
    const socials = document.createElement("a");
    socials.className = "ihmb-chrome-link";
    socials.href = HUB + "/socials/";
    socials.textContent = "Socials";
    wide.appendChild(surveys);
    wide.appendChild(socials);

    const browseBtn = document.createElement("button");
    browseBtn.type = "button";
    browseBtn.className = "ihmb-chrome-browse";
    browseBtn.textContent = "Browse";
    browseBtn.setAttribute("aria-haspopup", "dialog");
    browseBtn.addEventListener("click", function () {
      openBrowse();
    });

    actions.appendChild(wide);
    actions.appendChild(browseBtn);
    barEl.appendChild(brand);
    barEl.appendChild(here);
    barEl.appendChild(actions);
    measureChrome();
    window.addEventListener("resize", measureChrome, { passive: true });
  }

  function ensureDialog() {
    if (dialogEl) return dialogEl;
    ensureCss();
    dialogEl = document.createElement("div");
    dialogEl.id = "ihmb-browse";
    dialogEl.className = "ihmb-browse";
    dialogEl.hidden = true;
    dialogEl.setAttribute("role", "dialog");
    dialogEl.setAttribute("aria-modal", "true");
    dialogEl.setAttribute("aria-label", "All tools");
    document.body.appendChild(dialogEl);
    return dialogEl;
  }

  function filteredTiles() {
    if (!navData) return [];
    const q = searchQ.trim().toLowerCase();
    const out = [];
    for (const sec of navData.sections || []) {
      if (activeSection !== "all" && sec.id !== activeSection) continue;
      for (const tile of sec.tiles || []) {
        if (!q) {
          out.push(tile);
          continue;
        }
        const hay = (tile.name + " " + tile.desc + " " + tile.id).toLowerCase();
        if (hay.indexOf(q) !== -1) out.push(tile);
      }
    }
    return out;
  }

  function renderDialog() {
    const root = ensureDialog();
    root.replaceChildren();

    const top = document.createElement("div");
    top.className = "ihmb-browse-top";

    const search = document.createElement("input");
    search.type = "search";
    search.className = "ihmb-browse-search";
    search.placeholder = "Search tools…";
    search.setAttribute("aria-label", "Search tools");
    search.value = searchQ;
    search.addEventListener("input", function () {
      searchQ = search.value;
      renderDialog();
      const next = root.querySelector(".ihmb-browse-search");
      if (next) {
        next.focus();
        try {
          next.setSelectionRange(searchQ.length, searchQ.length);
        } catch (_) {}
      }
    });

    const esc = document.createElement("button");
    esc.type = "button";
    esc.className = "ihmb-browse-esc";
    esc.textContent = "Esc";
    esc.addEventListener("click", closeBrowse);

    top.appendChild(search);
    top.appendChild(esc);

    const tabs = document.createElement("div");
    tabs.className = "ihmb-browse-tabs";
    tabs.setAttribute("role", "tablist");
    const tabDefs = [{ id: "all", label: "All" }].concat(
      (navData && navData.sections) || []
    );
    for (const t of tabDefs) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ihmb-browse-tab";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", t.id === activeSection ? "true" : "false");
      btn.textContent = t.label || t.id;
      btn.addEventListener("click", function () {
        activeSection = t.id;
        renderDialog();
      });
      tabs.appendChild(btn);
    }

    const body = document.createElement("div");
    body.className = "ihmb-browse-body";
    const list = document.createElement("ul");
    list.className = "ihmb-browse-grid";
    const tiles = filteredTiles();
    const current = findCurrentTile();
    if (!tiles.length) {
      const empty = document.createElement("p");
      empty.className = "ihmb-browse-empty";
      empty.textContent = navData && navData.sections && navData.sections.length
        ? "No matches."
        : "Catalog unavailable — open the Hub.";
      body.appendChild(empty);
    } else {
      for (const tile of tiles) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.className = "ihmb-browse-card";
        a.href = tile.href;
        if (current && current.id === tile.id) a.classList.add("is-current");

        const row = document.createElement("div");
        row.className = "ihmb-browse-card-top";
        const iu = iconUrl(tile.icon);
        if (iu) {
          const img = document.createElement("img");
          img.className = "ihmb-browse-icon";
          img.src = iu;
          img.alt = "";
          img.width = 22;
          img.height = 22;
          row.appendChild(img);
        }
        const name = document.createElement("div");
        name.className = "ihmb-browse-name";
        name.textContent = tile.name;
        row.appendChild(name);

        const desc = document.createElement("p");
        desc.className = "ihmb-browse-desc";
        desc.textContent = tile.desc || "";

        const badges = document.createElement("div");
        badges.className = "ihmb-browse-badges";
        for (const L of tile.links || []) {
          if (L.kind === "live" || L.kind === "peek" || L.kind === "apk") {
            const b = document.createElement("span");
            b.className = "ihmb-browse-badge";
            b.textContent = L.label || L.kind;
            badges.appendChild(b);
          }
        }
        if (!(tile.links || []).some(function (L) {
          return L.kind === "live" || L.kind === "peek";
        })) {
          const gh = (tile.links || []).find(function (L) {
            return L.kind === "github";
          });
          if (gh) {
            const b = document.createElement("span");
            b.className = "ihmb-browse-badge";
            b.textContent = "GitHub";
            badges.appendChild(b);
          }
        }

        a.appendChild(row);
        a.appendChild(desc);
        a.appendChild(badges);
        li.appendChild(a);
        list.appendChild(li);
      }
      body.appendChild(list);
    }

    const foot = document.createElement("div");
    foot.className = "ihmb-browse-foot";
    const home = document.createElement("a");
    home.href = (navData && navData.hub) || HUB + "/";
    home.textContent = "Hub home";
    const all = document.createElement("a");
    all.href = (navData && navData.allApps) || HUB + "/#work";
    all.textContent = "All tools on hub";
    foot.appendChild(home);
    foot.appendChild(all);

    root.appendChild(top);
    root.appendChild(tabs);
    root.appendChild(body);
    root.appendChild(foot);
  }

  function setMainInert(on) {
    const nodes = document.querySelectorAll("body > *:not(#ihmb-browse)");
    nodes.forEach(function (n) {
      if (on) n.setAttribute("inert", "");
      else n.removeAttribute("inert");
    });
  }

  function trapKey(e) {
    if (!browseOpen || !dialogEl) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeBrowse();
      return;
    }
    if (e.key !== "Tab") return;
    const focusables = dialogEl.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function openBrowse(sectionId) {
    lastFocus = document.activeElement;
    activeSection = sectionId || "all";
    searchQ = "";
    loadNav().then(function () {
      const root = ensureDialog();
      renderDialog();
      root.hidden = false;
      requestAnimationFrame(function () {
        root.classList.add("is-open");
      });
      browseOpen = true;
      setMainInert(true);
      document.addEventListener("keydown", trapKey, true);
      const search = root.querySelector(".ihmb-browse-search");
      if (search) search.focus();
    });
  }

  function closeBrowse() {
    if (!dialogEl) return;
    browseOpen = false;
    dialogEl.classList.remove("is-open");
    dialogEl.hidden = true;
    setMainInert(false);
    document.removeEventListener("keydown", trapKey, true);
    if (lastFocus && typeof lastFocus.focus === "function") {
      try {
        lastFocus.focus();
      } catch (_) {}
    }
    lastFocus = null;
  }

  function onGlobalKey(e) {
    if (browseOpen) return;
    const t = e.target;
    const tag = t && t.tagName ? t.tagName.toLowerCase() : "";
    if (
      tag === "input" ||
      tag === "textarea" ||
      tag === "select" ||
      (t && t.isContentEditable)
    ) {
      return;
    }
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openBrowse();
      return;
    }
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      openBrowse();
    }
  }

  async function boot() {
    await loadNav();
    mountBar();
    document.addEventListener("keydown", onGlobalKey);
  }

  window.IHMB_CHROME = {
    openBrowse: openBrowse,
    closeBrowse: closeBrowse,
    refresh: function () {
      mountBar();
    },
    getNav: function () {
      return navData;
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
