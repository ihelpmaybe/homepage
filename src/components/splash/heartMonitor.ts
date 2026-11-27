import gsap from "@/lib/gsap-boot";

export type HeartMonitorEls = {
  flat: SVGPathElement | null;
  live: SVGPathElement | null;
  tip: SVGCircleElement | null;
  clip: SVGRectElement | null;
  bar: HTMLDivElement | null;
};

const VB_W = 400;
/** How much of the trace stays visible behind the tip (CRT fade). */
const TRAIL = 72;

/**
 * CRT-style monitor: tip travels L→R; only a short trail stays lit.
 * Flatline (asystole) → shock → heartbeat returns.
 */
export function addHeartMonitorBeat(
  tl: gsap.core.Timeline,
  els: HeartMonitorEls,
  at: number,
  fast: boolean,
  onShock: () => void,
) {
  const { flat, live, tip, clip, bar } = els;
  if (!flat || !live || !tip || !clip) return at;

  const wrap = bar?.parentElement;
  const deadDur = fast ? 0.42 : 0.55;
  const liveDur = fast ? 0.55 : 0.72;
  const shockGap = fast ? 0.03 : 0.05;

  const scan = { x: 0 };

  const applyScan = () => {
    const x = scan.x;
    const left = Math.max(0, x - TRAIL);
    tip.setAttribute("cx", String(x));
    clip.setAttribute("x", String(left));
    clip.setAttribute("width", String(Math.max(0, x - left)));
  };

  gsap.set([flat, live], { opacity: 0 });
  gsap.set(tip, { opacity: 0 });
  tip.setAttribute("cx", "0");
  tip.setAttribute("r", "3.2");
  clip.setAttribute("x", "0");
  clip.setAttribute("width", "0");

  tl.add(() => {
    wrap?.classList.add("splash-beating");
    wrap?.classList.remove("splash-revived");
    if (bar) {
      gsap.set(bar, {
        background: "transparent",
        boxShadow: "none",
        height: "2px",
      });
    }
    gsap.set(flat, { opacity: 1 });
    gsap.set(live, { opacity: 0 });
    gsap.set(tip, { opacity: 1 });
    scan.x = 0;
    applyScan();
  }, at);

  // ── 1. Dead flatline sweep ───────────────────────────
  tl.to(
    scan,
    {
      x: VB_W,
      duration: deadDur,
      ease: "none",
      onUpdate: applyScan,
    },
    at,
  );

  const shockAt = at + deadDur;

  tl.add(() => {
    onShock();
  }, shockAt);

  tl.to(tip, { opacity: 0.15, duration: 0.03, ease: "none" }, shockAt);
  tl.to(
    tip,
    { opacity: 1, duration: 0.06, ease: "power2.out" },
    shockAt + 0.04,
  );

  // ── 2. Alive heartbeat sweep ─────────────────────────
  const reviveAt = shockAt + shockGap;
  tl.add(() => {
    wrap?.classList.add("splash-revived");
    gsap.set(flat, { opacity: 0 });
    gsap.set(live, { opacity: 1 });
    tip.setAttribute("r", "3.2");
    scan.x = 0;
    applyScan();
  }, reviveAt);

  tl.to(
    scan,
    {
      x: VB_W,
      duration: liveDur,
      ease: "none",
      onUpdate: applyScan,
    },
    reviveAt,
  );

  const pulseAt = (t: number) => {
    tl.to(
      tip,
      {
        attr: { r: 5.5 },
        duration: 0.045,
        yoyo: true,
        repeat: 1,
        ease: "power2.out",
      },
      t,
    );
  };
  pulseAt(reviveAt + liveDur * 0.28);
  pulseAt(reviveAt + liveDur * 0.52);
  pulseAt(reviveAt + liveDur * 0.76);

  const endAt = reviveAt + liveDur;
  // Trail + tip clear so nothing hangs into the boom
  tl.to(tip, { opacity: 0, duration: 0.12, ease: "power2.in" }, endAt - 0.08);
  tl.add(() => {
    clip.setAttribute("width", "0");
    gsap.set([flat, live], { opacity: 0 });
  }, endAt);

  return endAt;
}
