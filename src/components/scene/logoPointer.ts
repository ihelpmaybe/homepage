import {
  DROP_COUNT,
  interact,
  playRippleSound,
  pointer,
  resetLogoInteract,
} from "./logoInteract";

/** Window-level grab / drag for the blood mark. Returns cleanup. */
export function bindLogoPointer(low: boolean) {
  let activePointerId: number | null = null;

  const releaseGrab = () => {
    if (interact.grabIndex >= 0) {
      const g = interact.pulls[interact.grabIndex];
      g.vx = 0;
      g.vy = 0;
    }
    pointer.down = false;
    pointer.hasPrev = false;
    pointer.mx = 0;
    pointer.my = 0;
    interact.grabIndex = -1;
    interact.pulling = false;
    activePointerId = null;
  };

  const syncPointer = (e: PointerEvent) => {
    if (pointer.down && e.pointerType === "mouse" && e.buttons === 0) {
      releaseGrab();
    }

    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    if (pointer.hasPrev) {
      pointer.mx += (nx - pointer.px) * window.innerWidth * 0.5;
      pointer.my += (pointer.py - ny) * window.innerHeight * 0.5;
    }
    pointer.x = nx;
    pointer.y = ny;
    pointer.px = nx;
    pointer.py = ny;
    pointer.hasPrev = true;
  };

  const isUiTarget = (t: EventTarget | null) => {
    if (!(t instanceof Element)) return false;
    return Boolean(
      t.closest(
        "a, button, input, textarea, select, label, summary, [role='button'], .site-nav, .hero-cta, .splash",
      ),
    );
  };

  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (isUiTarget(e.target)) return;

    syncPointer(e);

    const threshold = low ? 0.12 : 0.2;
    if (interact.near <= threshold) return;

    pointer.down = true;
    activePointerId = e.pointerId;

    try {
      document.documentElement.setPointerCapture(e.pointerId);
    } catch {
      // capture is best-effort
    }

    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < DROP_COUNT; i++) {
      const d = interact.dropScreen[i];
      const dist = Math.hypot(pointer.x - d.x, pointer.y - d.y);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    interact.grabIndex = best;
    interact.pulling = false;
    interact.rippleOrigin = best;
    interact.rippleAge = 0;
    pointer.clicked = true;
    playRippleSound();
  };

  const onUp = (e: PointerEvent) => {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    try {
      if (activePointerId !== null) {
        document.documentElement.releasePointerCapture(activePointerId);
      }
    } catch {
      // already released
    }
    releaseGrab();
  };

  const onLostCapture = () => releaseGrab();
  const onBlur = () => releaseGrab();
  const onVisibility = () => {
    if (document.hidden) releaseGrab();
  };

  window.addEventListener("pointermove", syncPointer, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  window.addEventListener("pointercancel", onUp, { passive: true });
  window.addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onVisibility);
  document.documentElement.addEventListener(
    "lostpointercapture",
    onLostCapture,
  );

  return () => {
    window.removeEventListener("pointermove", syncPointer);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    window.removeEventListener("blur", onBlur);
    document.removeEventListener("visibilitychange", onVisibility);
    document.documentElement.removeEventListener(
      "lostpointercapture",
      onLostCapture,
    );
    releaseGrab();
    document.documentElement.style.cursor = "";
    resetLogoInteract();
  };
}
