import gsap from "@/lib/gsap-boot";
import { bloodState } from "@/lib/blood-state";
import { unlockScroll } from "@/lib/scroll-to";
import { finishIntro } from "./finishIntro";
import { addHeartMonitorBeat } from "./heartMonitor";
import { SEQUENCE, SPLASH_SPEED, type SeqItem } from "./sequence";

export type IntroEls = {
  root: HTMLDivElement;
  word: HTMLDivElement | null;
  logo: HTMLImageElement | null;
  drop: HTMLDivElement | null;
  bar: HTMLDivElement | null;
  ecgFlat: SVGPathElement | null;
  ecgLive: SVGPathElement | null;
  ecgTip: SVGCircleElement | null;
  ecgClip: SVGRectElement | null;
  laserL: HTMLDivElement | null;
  laserR: HTMLDivElement | null;
  flash: HTMLDivElement | null;
  boom: HTMLDivElement | null;
};

export type IntroCallbacks = {
  setLine: (item: SeqItem) => void;
  onDone: () => void;
};

function hideUntilAnimated(els: IntroEls, barWidth: number, dropFromY: number) {
  gsap.set([els.laserL, els.laserR], { scaleX: 0, opacity: 0 });
  gsap.set(els.flash, { opacity: 0 });
  gsap.set(els.boom, { opacity: 0, scale: 0.18 });
  gsap.set(els.bar, {
    width: barWidth,
    scaleX: 0,
    opacity: 0,
    transformOrigin: "center center",
  });
  gsap.set(els.drop, {
    y: dropFromY,
    scaleX: 0.88,
    scaleY: 1.2,
    opacity: 0,
  });
  gsap.set(els.logo, {
    opacity: 0,
    scale: 0.84,
    filter: "blur(22px)",
  });
  gsap.set(els.word, { opacity: 0, y: 10 });
  if (els.ecgFlat) gsap.set(els.ecgFlat, { opacity: 0 });
  if (els.ecgLive) gsap.set(els.ecgLive, { opacity: 0 });
  if (els.ecgTip) gsap.set(els.ecgTip, { opacity: 0 });
  if (els.ecgClip) els.ecgClip.setAttribute("width", "0");
}

/** Drop → flatline → defib → sinus return → fog. */
export function buildIntroTimeline(
  els: IntroEls,
  { setLine, onDone }: IntroCallbacks,
  fast: boolean,
) {
  const speed = fast ? SPLASH_SPEED * 0.75 : SPLASH_SPEED;
  const tl = gsap.timeline({
    // GSAP 3.15: force3D in defaults throws "Invalid property" and stalls the intro
    defaults: { ease: "power2.inOut" },
  });

  const barWidth = Math.min(window.innerWidth * 0.5, 32 * 16);
  const dropFromY = -Math.min(window.innerHeight * 0.45, 360);
  hideUntilAnimated(els, barWidth, dropFromY);

  /* ── 1. Drop falls ────────────────────────────────── */
  tl.to(els.drop, {
    opacity: 1,
    duration: 0.14,
    ease: "power1.out",
  });
  tl.to(els.drop, {
    y: 0,
    scaleX: 0.74,
    scaleY: 1.38,
    duration: fast ? 0.58 : 0.78,
    ease: "power3.in",
  });

  tl.to(els.drop, {
    scaleX: 1.6,
    scaleY: 0.55,
    y: 2,
    duration: 0.055,
    ease: "power4.in",
  });

  const impactAt = tl.duration();
  // Seed ≈ flattened drop width; bar grows from that shared shape
  const seed = gsap.utils.clamp(0.025, 0.09, 44 / barWidth);
  const spill = seed * 2.4;
  const morphDur = fast ? 0.26 : 0.34;

  /* ── 2. Drop morphs into loading bar ──────────────── */

  tl.set(
    els.bar,
    {
      opacity: 0,
      scaleX: seed * 0.35,
      transformOrigin: "center center",
    },
    impactAt,
  );
  tl.to(
    els.bar,
    {
      opacity: 1,
      scaleX: spill,
      duration: morphDur,
      ease: "power2.out",
    },
    impactAt,
  );

  tl.to(
    els.drop,
    {
      scaleX: 9,
      scaleY: 0.02,
      y: 5,
      opacity: 0,
      duration: morphDur,
      ease: "power2.out",
    },
    impactAt,
  );

  tl.fromTo(
    els.bar,
    { boxShadow: "0 0 4px rgba(230, 25, 230, 0.4)" },
    {
      boxShadow:
        "0 0 14px rgba(230, 25, 230, 0.85), 0 0 28px rgba(0, 234, 255, 0.35)",
      duration: morphDur * 0.7,
      ease: "power1.out",
    },
    impactAt,
  );

  const landAt = impactAt + morphDur;

  /* ── 3. Creed lines (bar keeps growing underneath) ── */
  const fadeIn = speed * 1.1;
  const fadeOut = speed * 0.32;

  SEQUENCE.forEach((item, i) => {
    const hold = item.kind === "brand" ? speed * 1.35 : speed * 1.55;
    const fadeInVars = {
      duration: fadeIn,
      opacity: 1,
      y: 0,
      ease: "power2.out" as const,
      onStart: () => {
        setLine(item);
        bloodState.phase = "words";
      },
    };
    if (i === 0) tl.to(els.word, fadeInVars, landAt);
    else tl.to(els.word, fadeInVars);

    tl.to(els.word, {
      duration: fadeOut,
      opacity: 0,
      y: -6,
      delay: hold,
      ease: "power2.in",
      onComplete: () => {
        gsap.set(els.word, { y: 10 });
      },
    });
  });

  tl.add(() => {
    bloodState.phase = "brand";
  });

  /* ── 4. Logo mark ─────────────────────────────────── */
  tl.to(els.logo, {
    duration: fast ? 0.9 : 1.15,
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    ease: "expo.out",
  });

  const chargeAt = tl.duration() + 0.5;
  const barGrowDur = chargeAt - landAt;

  tl.to(
    els.bar,
    {
      scaleX: 1,
      duration: barGrowDur,
      ease: "none",
    },
    landAt,
  );

  /* ── 5. Flatline travel → defib shock → heartbeat returns ─ */
  tl.to(
    els.bar,
    {
      duration: 0.2,
      boxShadow:
        "0 0 10px #ff2bd6, 0 0 28px #e619e6, 0 0 56px rgba(0,234,255,0.75)",
      background: "#e619e6",
      ease: "power2.in",
    },
    chargeAt,
  );

  tl.add(() => {
    bloodState.phase = "red";
  }, chargeAt);

  const beatEnd = addHeartMonitorBeat(
    tl,
    {
      flat: els.ecgFlat,
      live: els.ecgLive,
      tip: els.ecgTip,
      clip: els.ecgClip,
      bar: els.bar,
    },
    chargeAt + 0.12,
    fast,
    () => {
      // Defib: lasers + white flash while flatline is fully drawn
      els.root.classList.add("splash-zapping");
      gsap.fromTo(
        els.laserL,
        { opacity: 0, scaleX: 0 },
        { opacity: 1, scaleX: 1, duration: 0.12, ease: "power4.out" },
      );
      gsap.fromTo(
        els.laserR,
        { opacity: 0, scaleX: 0 },
        { opacity: 1, scaleX: 1, duration: 0.12, ease: "power4.out" },
      );
      gsap
        .timeline()
        .to(els.flash, { opacity: 0.95, duration: 0.03, ease: "none" })
        .to(els.flash, { opacity: 0.1, duration: 0.04, ease: "none" })
        .to(els.flash, { opacity: 1, duration: 0.025, ease: "none" })
        .to(els.flash, { opacity: 0.15, duration: 0.05, ease: "none" })
        .to(els.flash, { opacity: 0.9, duration: 0.03, ease: "none" });
      gsap.to(".splash-stage", {
        x: "+=6",
        duration: 0.03,
        yoyo: true,
        repeat: 7,
        ease: "none",
      });
    },
  );

  // After sinus returns — boom / fog take over
  const blastDur = fast ? 0.3 : 0.4;
  const redProxy = { v: 0 };
  tl.to(
    els.boom,
    {
      opacity: 1,
      scale: 1,
      duration: blastDur,
      ease: "power4.out",
    },
    beatEnd,
  );
  tl.to(
    els.flash,
    { opacity: 0, duration: 0.22, ease: "power2.out" },
    beatEnd,
  );
  tl.to(
    redProxy,
    {
      v: 1,
      duration: blastDur,
      ease: "power4.out",
      onUpdate: () => {
        bloodState.red = redProxy.v;
      },
    },
    beatEnd,
  );

  tl.to(
    [els.laserL, els.laserR, els.bar, els.logo],
    { opacity: 0, duration: 0.14, ease: "power2.in" },
    "<0.08",
  );

  /* ── 6. Thick still fog, then blow up-right ────────── */
  tl.add(() => {
    els.root.classList.remove("splash-zapping");
    bloodState.phase = "suck";
    bloodState.red = 1;
    bloodState.absorb = 0;
    document.documentElement.classList.add("intro-done");
    unlockScroll();
    els.root.style.pointerEvents = "none";
    gsap.set(els.root, { pointerEvents: "none" });
    gsap.to([els.root.querySelector(".splash-black"), els.boom], {
      opacity: 0,
      duration: 0.32,
      ease: "power2.in",
    });
    gsap.set(els.root.querySelector(".splash-stage"), { autoAlpha: 0 });
  });

  // Hold: extra-thick still blanket over the site
  tl.to({}, { duration: fast ? 0.55 : 0.85 });

  // absorb = fog disperse (BloodFlood: blow up-right)
  const mistProxy = { v: 0 };
  tl.to(mistProxy, {
    v: 1,
    duration: fast ? 1.35 : 1.9,
    ease: "power1.out",
    onUpdate: () => {
      bloodState.absorb = mistProxy.v;
      bloodState.red = 1 - mistProxy.v * 0.25;
    },
  });

  const clearProxy = { v: 0 };
  tl.to(clearProxy, {
    v: 1,
    duration: fast ? 0.35 : 0.5,
    ease: "power2.out",
    onUpdate: () => {
      const u = clearProxy.v;
      bloodState.red = Math.max(0, (1 - mistProxy.v * 0.25) * (1 - u));
      bloodState.absorb = Math.min(1, mistProxy.v + u * 0.25);
    },
    onComplete: () => {
      finishIntro(false);
      onDone();
    },
  });

  return tl;
}
