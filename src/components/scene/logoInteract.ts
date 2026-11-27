export const DROP_COUNT = 4;

export type Pull = { x: number; y: number; vx: number; vy: number };

export const pointer = {
  x: 0,
  y: 0,
  mx: 0,
  my: 0,
  px: 0,
  py: 0,
  down: false,
  clicked: false,
  hasPrev: false,
};

/** Wheel delta while stuck at page top — drained each logo frame into spin. */
export const topSpin = {
  impulse: 0,
};

export const interact = {
  near: 0,
  /** smoothed wind force (heavily filtered mouse motion) */
  windX: 0,
  windY: 0,
  /** seconds since last ripple; large = idle */
  rippleAge: 99,
  /** which drop was clicked — ripple starts there */
  rippleOrigin: 0,
  /** drop currently held (-1 = none) */
  grabIndex: -1,
  /** true once the pointer has moved enough while held */
  pulling: false,
  /** per-drop pull offset from rest (logo-local) */
  pulls: [
    { x: 0, y: 0, vx: 0, vy: 0 },
    { x: 0, y: 0, vx: 0, vy: 0 },
    { x: 0, y: 0, vx: 0, vy: 0 },
    { x: 0, y: 0, vx: 0, vy: 0 },
  ] as Pull[],
  /** NDC screen positions of each drop (updated every frame) */
  dropScreen: [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ],
};

export function clampPull(p: Pull, max = 1.35) {
  const len = Math.hypot(p.x, p.y);
  if (len > max) {
    const s = max / len;
    p.x *= s;
    p.y *= s;
  }
}

let audioCtx: AudioContext | null = null;

export function playRippleSound() {
  try {
    audioCtx ??= new AudioContext();
    const ctx = audioCtx;
    if (ctx.state === "suspended") void ctx.resume();
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, t0);
    osc.frequency.exponentialRampToValueAtTime(180, t0 + 0.28);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.09, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.34);
  } catch {
    // autoplay / unsupported — ignore
  }
}

export function rippleDelay(index: number) {
  const origin = interact.rippleOrigin;
  const cw = (index - origin + DROP_COUNT) % DROP_COUNT;
  const ccw = (origin - index + DROP_COUNT) % DROP_COUNT;
  return Math.min(cw, ccw) * 0.1;
}

/** Clear grab / wind / pulls — call when the logo unmounts so soft-nav doesn't inherit. */
export function resetLogoInteract() {
  pointer.x = 0;
  pointer.y = 0;
  pointer.mx = 0;
  pointer.my = 0;
  pointer.px = 0;
  pointer.py = 0;
  pointer.down = false;
  pointer.clicked = false;
  pointer.hasPrev = false;
  topSpin.impulse = 0;
  interact.near = 0;
  interact.windX = 0;
  interact.windY = 0;
  interact.rippleAge = 99;
  interact.rippleOrigin = 0;
  interact.grabIndex = -1;
  interact.pulling = false;
  for (const p of interact.pulls) {
    p.x = 0;
    p.y = 0;
    p.vx = 0;
    p.vy = 0;
  }
}
