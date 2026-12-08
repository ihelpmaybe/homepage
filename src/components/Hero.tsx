"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import gsap from "@/lib/gsap-boot";
import { scrollToId } from "@/lib/scroll-to";

const HERO_SEL = [".hero-brand", ".hero-line", ".hero-cta"] as const;

function buildHeroEntrance(mobile: boolean) {
  // Brand lands in the first screen; line + CTAs wait below the fold
  return gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .to(".hero-brand", {
      y: 0,
      autoAlpha: 1,
      duration: mobile ? 0.75 : 1.1,
    })
    .to(
      ".hero-line",
      {
        y: 0,
        autoAlpha: 1,
        duration: mobile ? 0.55 : 0.85,
      },
      "+=0.15",
    )
    .to(
      ".hero-cta",
      {
        y: 0,
        autoAlpha: 1,
        duration: mobile ? 0.45 : 0.7,
      },
      "-=0.3",
    );
}

/** Fire `cb` once splash adds `.intro-done` (or immediately if already set). */
function whenIntroDone(cb: () => void): () => void {
  const ready = () =>
    document.documentElement.classList.contains("intro-done");

  if (ready()) {
    cb();
    return () => {};
  }

  const obs = new MutationObserver(() => {
    if (!ready()) return;
    obs.disconnect();
    cb();
  });
  obs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => obs.disconnect();
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const played = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const dist = mobile ? 36 : 80;

    const ctx = gsap.context(() => {
      gsap.set([...HERO_SEL], { autoAlpha: 0, y: dist });
    }, root);

    const play = () => {
      if (played.current) return;
      played.current = true;

      if (reduced) {
        gsap.set([...HERO_SEL], { autoAlpha: 1, y: 0 });
        return;
      }
      buildHeroEntrance(mobile);
    };

    let delayTimer: ReturnType<typeof setTimeout> | undefined;
    const stopWatch = whenIntroDone(() => {
      delayTimer = setTimeout(play, 450);
    });
    const safety = setTimeout(play, 14000);

    return () => {
      stopWatch();
      clearTimeout(delayTimer);
      clearTimeout(safety);
      ctx.revert();
    };
  }, []);

  const goTo = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = scrollToId(id);
    if (ok) history.pushState(null, "", `#${id}`);
  };

  const openBrowse = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const api = (
      window as Window & {
        IHMB_CHROME?: { openBrowse?: (section?: string) => void };
      }
    ).IHMB_CHROME;
    if (api?.openBrowse) {
      api.openBrowse("work");
      return;
    }
    goTo(e, "work");
  };

  return (
    <section ref={root} id="top" className="hero">
      <div className="hero-brand-stage">
        <h1 className="hero-brand">ihelpmaybe</h1>
      </div>

      <div className="hero-more">
        <p className="hero-line">
          <span>Sovereignty. Decentralization.</span>
          <span>Money backed by time — HEX on Pulse.</span>
        </p>
        <div className="hero-cta">
          <a
            className="btn btn-blood"
            href="#work"
            onClick={openBrowse}
          >
            <span className="btn-blood-fill" aria-hidden="true">
              <span className="btn-blood-wave" />
            </span>
            <span className="btn-blood-label">Browse all tools</span>
          </a>
          <a
            className="btn btn-blood"
            href="#about"
            onClick={(e) => goTo(e, "about")}
          >
            <span className="btn-blood-fill" aria-hidden="true">
              <span className="btn-blood-wave" />
            </span>
            <span className="btn-blood-label">Why this</span>
          </a>
        </div>
      </div>
    </section>
  );
}
