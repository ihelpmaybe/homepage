"use client";

import { useEffect, useId, useRef, useState } from "react";
import gsap from "@/lib/gsap-boot";
import {
  bloodState,
  hasSeenIntro,
  resetBloodVisuals,
} from "@/lib/blood-state";
import { getPerfTier, prefersReducedMotion } from "@/lib/device";
import { unlockScroll } from "@/lib/scroll-to";
import { buildIntroTimeline } from "./splash/buildIntroTimeline";
import { finishIntro } from "./splash/finishIntro";
import type { SeqItem } from "./splash/sequence";

/** Hard unlock — long black splash reads as a down site. */
const INTRO_WATCHDOG_MS = 8_000;

/**
 * Intro: drop → bar → creed → logo → lasers → red vacuum.
 *
 * Boot is deferred with setTimeout(0) so React Strict Mode’s effect
 * mount→cleanup→mount does not kill the timeline before the first paint.
 */
export function Splash() {
  const root = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const ecgFlatRef = useRef<SVGPathElement>(null);
  const ecgLiveRef = useRef<SVGPathElement>(null);
  const ecgTipRef = useRef<SVGCircleElement>(null);
  const ecgClipRef = useRef<SVGRectElement>(null);
  const laserLRef = useRef<HTMLDivElement>(null);
  const laserRRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const boomRef = useRef<HTMLDivElement>(null);
  const ecgClipId = useId().replace(/:/g, "");
  const [gone, setGone] = useState(false);
  const [line, setLine] = useState<SeqItem | null>(null);
  const finishedRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const endIntro = (instant: boolean) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    tlRef.current?.kill();
    tlRef.current = null;
    finishIntro(instant);
    setGone(true);
  };

  useEffect(() => {
    if (hasSeenIntro() || prefersReducedMotion()) {
      endIntro(true);
      return;
    }

    let dead = false;
    let watchdog: ReturnType<typeof setTimeout> | null = null;
    let bootTimer: ReturnType<typeof setTimeout> | null = null;
    let raf = 0;
    let tries = 0;

    const boot = () => {
      if (dead || finishedRef.current) return;

      const rootEl = root.current;
      const dropEl = dropRef.current;
      const barEl = barRef.current;
      const ecgReady =
        ecgFlatRef.current &&
        ecgLiveRef.current &&
        ecgTipRef.current &&
        ecgClipRef.current;
      if (!rootEl || !dropEl || !barEl || !ecgReady) {
        if (tries++ < 40) {
          raf = requestAnimationFrame(boot);
        } else {
          endIntro(true);
        }
        return;
      }

      document.documentElement.style.overflow = "hidden";
      bloodState.phase = "boot";
      resetBloodVisuals();

      try {
        // Prove CSSPlugin can write before building the full timeline
        gsap.set(dropEl, { opacity: 0, y: -40 });
        if (!dropEl.getAttribute("style")) {
          endIntro(true);
          return;
        }

        const fast = getPerfTier() === "low";
        const tl = buildIntroTimeline(
          {
            root: rootEl,
            word: wordRef.current,
            logo: logoRef.current,
            drop: dropEl,
            bar: barEl,
            ecgFlat: ecgFlatRef.current,
            ecgLive: ecgLiveRef.current,
            ecgTip: ecgTipRef.current,
            ecgClip: ecgClipRef.current,
            laserL: laserLRef.current,
            laserR: laserRRef.current,
            flash: flashRef.current,
            boom: boomRef.current,
          },
          {
            setLine,
            onDone: () => {
              if (!dead) endIntro(false);
            },
          },
          fast,
        );
        if (dead) {
          tl.kill();
          return;
        }
        tlRef.current = tl;
      } catch {
        endIntro(true);
        return;
      }

      watchdog = setTimeout(() => {
        if (!dead && !finishedRef.current) endIntro(true);
      }, INTRO_WATCHDOG_MS);
    };

    // Escape Strict Mode double-invoke: only the surviving timer boots
    bootTimer = setTimeout(boot, 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") endIntro(true);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      dead = true;
      if (bootTimer) clearTimeout(bootTimer);
      cancelAnimationFrame(raf);
      if (watchdog) clearTimeout(watchdog);
      window.removeEventListener("keydown", onKey);
      tlRef.current?.kill();
      tlRef.current = null;
      unlockScroll();
      if (bloodState.phase !== "done" && !document.documentElement.classList.contains("intro-done")) {
        resetBloodVisuals();
        bloodState.phase = "boot";
      }
    };
  }, []);

  useEffect(() => {
    if (gone) return;
    const rootEl = root.current;
    const skip = rootEl?.querySelector<HTMLButtonElement>(".splash-skip");
    skip?.focus();
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !rootEl) return;
      const nodes = [...rootEl.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      )];
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onTab, true);
    return () => document.removeEventListener("keydown", onTab, true);
  }, [gone]);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="splash"
      role="dialog"
      aria-modal="true"
      aria-label="Introduction"
      onClick={() => endIntro(true)}
    >
      <div className="splash-black" aria-hidden />
      <div ref={boomRef} className="splash-boom" aria-hidden />
      <div ref={flashRef} className="splash-flash" aria-hidden />

      <div className="splash-stage" aria-hidden>
        <div className="splash-word-slot">
          <div
            ref={wordRef}
            className="splash-word"
            data-kind={line?.kind}
          >
            {line ? (
              <span className="splash-word-inner">
                {line.parts.map((part, i) =>
                  part.accent ? (
                    <span key={i} className="splash-accent">
                      {part.text}
                    </span>
                  ) : (
                    <span key={i}>{part.text}</span>
                  ),
                )}
              </span>
            ) : null}
          </div>
          <img
            ref={logoRef}
            className="splash-logo"
            src="/logo-mark.png"
            alt=""
            width={160}
            height={160}
            decoding="async"
          />
        </div>

        <div className="splash-bar-wrap">
          <div ref={dropRef} className="splash-drop">
            <div className="splash-drop-shape" />
          </div>
          <div ref={barRef} className="splash-bar">
            <div ref={laserLRef} className="splash-laser splash-laser-l" />
            <div ref={laserRRef} className="splash-laser splash-laser-r" />
          </div>
          <svg
            className="splash-ecg"
            viewBox="0 0 400 64"
            preserveAspectRatio="none"
            aria-hidden
          >
            <defs>
              <clipPath id={ecgClipId}>
                <rect ref={ecgClipRef} x="0" y="0" width="0" height="64" />
              </clipPath>
            </defs>
            <g clipPath={`url(#${ecgClipId})`}>
              {/* Asystole */}
              <path
                ref={ecgFlatRef}
                className="splash-ecg-flat"
                d="M0 32 H400"
              />
              {/* Sinus restored — three QRS complexes */}
              <path
                ref={ecgLiveRef}
                className="splash-ecg-live"
                d="M0 32 H70 L78 32 L84 32 L90 6 L96 58 L102 32 L118 32 L124 24 L130 32 H195 L203 32 L209 32 L215 6 L221 58 L227 32 L243 32 L249 24 L255 32 H320 L328 32 L334 32 L340 6 L346 58 L352 32 L368 32 L374 24 L380 32 H400"
              />
            </g>
            <circle
              ref={ecgTipRef}
              className="splash-ecg-tip"
              cx="0"
              cy="32"
              r="3.2"
            />
          </svg>
        </div>
      </div>

      <button
        type="button"
        className="splash-skip"
        onClick={() => endIntro(true)}
      >
        Skip intro
      </button>
    </div>
  );
}
