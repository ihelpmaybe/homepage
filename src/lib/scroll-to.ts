import gsap from "@/lib/gsap-boot";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollState } from "@/lib/scroll-state";

export { hashFromHref } from "@/lib/hash-from-href";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll stack (read this before changing scroll behavior):
 *
 * 1. Lenis — smooth wheel scrolling (owned by SmoothScroll)
 * 2. GSAP ScrollTrigger — pin / reveal / video rail (updates from Lenis)
 * 3. native window.scrollTo — fallback when Lenis is stopped / missing
 *
 * Always route in-page jumps through `scrollToId`. Do not call Lenis or
 * window.scrollTo directly from components unless you also call unlockScroll.
 *
 * Video rails pin and inject spacers — always refresh ScrollTrigger before
 * measuring a target, then correct once after layout settles.
 */

/** Clear overflow locks left by splash / mobile nav / HMR mid-intro. */
export function unlockScroll() {
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
  document.documentElement.style.removeProperty("overflow");
  document.body.style.removeProperty("overflow");
}

function navOffset() {
  const nav = document.querySelector<HTMLElement>(".site-nav");
  return (nav?.offsetHeight ?? 72) + 16;
}

function refreshPinLayout() {
  try {
    ScrollTrigger.refresh();
  } catch {
    /* ScrollTrigger not registered yet (reduced-motion / early boot) */
  }
}

function nativeScrollTo(el: HTMLElement, offset: number, smooth: boolean) {
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({
    top: Math.max(0, top),
    behavior: smooth ? "smooth" : "auto",
  });
}

function jumpToEl(el: HTMLElement, { smooth }: { smooth: boolean }) {
  const offset = navOffset();
  const lenis = scrollState.lenis;

  if (lenis) {
    try {
      lenis.start();
      lenis.scrollTo(el, {
        offset: -offset,
        duration: smooth ? 1.25 : 0,
        force: true,
        programmatic: true,
      });
      return;
    } catch {
      /* fall through */
    }
  }
  nativeScrollTo(el, offset, smooth);
}

/**
 * Smooth-scroll to an element id, clearing the fixed nav.
 * Refreshes pin layout first, then corrects once after spacers settle.
 */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;

  unlockScroll();
  refreshPinLayout();
  jumpToEl(el, { smooth: true });

  // Pin spacers / track width can lag one frame behind refresh
  requestAnimationFrame(() => {
    refreshPinLayout();
    requestAnimationFrame(() => {
      const still = document.getElementById(id);
      if (still) jumpToEl(still, { smooth: false });
    });
  });

  return true;
}

/**
 * Boot / soft-nav deep link: wait for `.intro-done`, then settle past pins.
 * Returns a cleanup that cancels pending timers / observers.
 */
export function scrollToIdWhenReady(id: string): () => void {
  let cancelled = false;
  let delayTimer: ReturnType<typeof setTimeout> | undefined;
  let loadHandler: (() => void) | undefined;
  let stopWatch: (() => void) | undefined;

  const go = () => {
    if (cancelled) return;
    scrollToId(id);
  };

  const arm = () => {
    if (cancelled) return;
    // Rails register pins in their own effects + rAF refresh
    requestAnimationFrame(() => {
      if (cancelled) return;
      refreshPinLayout();
      requestAnimationFrame(go);
    });
    // After images / fonts / track width
    if (document.readyState === "complete") {
      delayTimer = setTimeout(go, 120);
    } else {
      loadHandler = () => {
        if (cancelled) return;
        refreshPinLayout();
        go();
      };
      window.addEventListener("load", loadHandler, { once: true });
      delayTimer = setTimeout(go, 400);
    }
  };

  const introDone = () =>
    document.documentElement.classList.contains("intro-done");

  if (introDone()) {
    arm();
  } else {
    const obs = new MutationObserver(() => {
      if (!introDone()) return;
      obs.disconnect();
      arm();
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    stopWatch = () => obs.disconnect();
  }

  return () => {
    cancelled = true;
    stopWatch?.();
    clearTimeout(delayTimer);
    if (loadHandler) window.removeEventListener("load", loadHandler);
  };
}

