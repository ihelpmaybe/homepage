"use client";

import { useEffect } from "react";

const CHROME_JS = "/chrome.js?v=1";

/**
 * Hub loads chrome for Browse dialog only (bar suppressed via data-ihmb-no-chrome).
 * Exposes window.IHMB_CHROME for Hero / Nav.
 */
export function HubChrome() {
  useEffect(() => {
    document.body?.setAttribute("data-ihmb-no-chrome", "");
    const w = window as Window & {
      IHMB_CHROME?: { refresh?: () => void };
    };
    if (document.getElementById("ihmb-chrome-script")) {
      w.IHMB_CHROME?.refresh?.();
      return;
    }
    const s = document.createElement("script");
    s.id = "ihmb-chrome-script";
    s.src = CHROME_JS;
    s.defer = true;
    document.body.appendChild(s);
  }, []);

  return null;
}
