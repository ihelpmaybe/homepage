/** Hub visit pixel — session hit on dedicated visits sheet (not Google Analytics). */

export type VisitSite = "hub";

declare global {
  interface Window {
    IHMB?: {
      hit?: (site: string, event: string) => void;
      visit?: (site: string) => void;
    };
  }
}

function ensurePixel(site: VisitSite): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  const sel = `script[src*="visit-pixel.js"][data-site="${site}"]`;
  if (document.querySelector(sel) && window.IHMB?.hit) return Promise.resolve();

  return new Promise((resolve) => {
    const finish = () => resolve();
    const existing = document.querySelector(
      `script[src*="visit-pixel.js"][data-site="${site}"]`,
    ) as HTMLScriptElement | null;
    if (existing) {
      if (window.IHMB?.hit) return finish();
      existing.addEventListener("load", finish, { once: true });
      setTimeout(finish, 800);
      return;
    }

    const cfg = document.createElement("script");
    cfg.src = "https://ihelpmaybe.github.io/js/visits-config.js";
    cfg.onload = () => {
      const s = document.createElement("script");
      s.src = "https://ihelpmaybe.github.io/js/visit-pixel.js";
      s.defer = true;
      s.setAttribute("data-site", site);
      s.addEventListener("load", finish, { once: true });
      document.head.appendChild(s);
    };
    cfg.onerror = finish;
    document.head.appendChild(cfg);
  });
}

/** Anonymous one hit per browser session. */
export function loadVisitPixel(site: VisitSite = "hub"): void {
  void ensurePixel(site);
}
