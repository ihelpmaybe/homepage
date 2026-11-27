import { scrollState } from "@/lib/scroll-state";
import { topSpin } from "./logoInteract";

const TOP_EPS = 6;

function scrollY() {
  return scrollState.lenis?.scroll ?? window.scrollY ?? 0;
}

/**
 * At page top, wheel-up (can’t scroll further) feeds the floating logo spin.
 * Returns cleanup.
 */
export function bindLogoTopSpin() {
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey) return; // trackpad pinch-zoom
    if (!document.documentElement.classList.contains("intro-done")) return;
    if (scrollY() > TOP_EPS) return;
    // Only the blocked direction — keep scrolling “up”
    if (e.deltaY >= 0) return;

    e.preventDefault();
    // Clamp so one big notch doesn’t nuke velocity; accumulate for smooth feel
    const d = Math.max(e.deltaY, -160);
    topSpin.impulse += d;
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  return () => window.removeEventListener("wheel", onWheel);
}
