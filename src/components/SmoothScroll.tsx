"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "@/lib/gsap-boot";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollState } from "@/lib/scroll-state";
import { hashFromHref } from "@/lib/hash-from-href";
import {
  scrollToId,
  scrollToIdWhenReady,
  unlockScroll,
} from "@/lib/scroll-to";
import { getPerfTier, prefersReducedMotion } from "@/lib/device";

gsap.registerPlugin(ScrollTrigger);

/**
 * Capture-phase click hijack for in-page hashes (`#support`, `/#contact`).
 * Opt out: `data-native-nav` on the link or an ancestor.
 */
function bindAnchorScroll() {
  const onClick = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const anchor = (e.target as Element | null)?.closest?.("a");
    if (!anchor || anchor.closest("[data-native-nav]")) return;

    const href = anchor.getAttribute("href");
    const hash = hashFromHref(href);
    if (!hash) return;

    // Soft-nav from another route — let Next <Link> handle /#…
    if (href?.startsWith("/#") && window.location.pathname !== "/") return;
    if (!document.getElementById(hash)) return;

    e.preventDefault();
    scrollToId(hash);
    history.pushState(null, "", `#${hash}`);
  };

  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

/**
 * Reload clears hash and stays at top; soft nav honors #section.
 * Deep links wait for intro + pin spacers (see scrollToIdWhenReady).
 */
function handleBootHash(): () => void {
  const nav = performance.getEntriesByType(
    "navigation",
  )[0] as PerformanceNavigationTiming | undefined;

  if (nav?.type === "reload" && window.location.hash) {
    history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
    window.scrollTo(0, 0);
    return () => {};
  }

  const bootHash = window.location.hash.replace(/^#/, "");
  if (!bootHash) return () => {};
  return scrollToIdWhenReady(bootHash);
}

function bindNativeScrollProgress() {
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollState.progress = max > 0 ? window.scrollY / max : 0;
    scrollState.velocity = 0;
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}

function bindRevealAnimations(low: boolean) {
  return gsap.context(() => {
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: low ? 28 : 48 },
        {
          autoAlpha: 1,
          y: 0,
          duration: low ? 0.7 : 1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        },
      );
    });
  });
}

function startLenis(low: boolean) {
  const lenis = new Lenis({
    duration: low ? 0.85 : 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: !low,
    touchMultiplier: low ? 1.35 : 1.1,
    anchors: false,
  });
  scrollState.lenis = lenis;

  lenis.on("scroll", (instance) => {
    scrollState.progress = instance.progress;
    scrollState.velocity = instance.velocity;
    ScrollTrigger.update();
  });

  // Lenis transform fights iframe fullscreen — pause while FS is open
  const onFullscreen = () => {
    if (document.fullscreenElement) lenis.stop();
    else lenis.start();
  };
  document.addEventListener("fullscreenchange", onFullscreen);

  document.documentElement.classList.add("lenis", "lenis-smooth");

  const ticker = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(ticker);
  gsap.ticker.lagSmoothing(0);

  const stop = () => {
    document.removeEventListener("fullscreenchange", onFullscreen);
    gsap.ticker.remove(ticker);
    document.documentElement.classList.remove("lenis", "lenis-smooth");
    scrollState.lenis = null;
    lenis.destroy();
  };

  return stop;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    unlockScroll(); // HMR may leave splash overflow:hidden

    const reduced = prefersReducedMotion();
    const low = getPerfTier() === "low";
    const unbindAnchors = bindAnchorScroll();
    const cancelBootHash = handleBootHash();

    if (reduced) {
      const unbindScroll = bindNativeScrollProgress();
      return () => {
        unbindAnchors();
        cancelBootHash();
        unbindScroll();
      };
    }

    const stopLenis = startLenis(low);
    const reveals = bindRevealAnimations(low);

    return () => {
      unbindAnchors();
      cancelBootHash();
      reveals.revert();
      stopLenis();
    };
  }, []);

  return <>{children}</>;
}
