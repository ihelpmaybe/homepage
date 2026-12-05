import * as THREE from "three";
import { bloodState } from "@/lib/blood-state";
import { scrollState } from "@/lib/scroll-state";
import { avoidEdgeOn } from "./dropletGeometry";
import {
  DROP_COUNT,
  clampPull,
  interact,
  pointer,
  topSpin,
} from "./logoInteract";
import { PULSE_WELLS } from "./pulseWells";

export type LogoSpin = {
  z: number;
  y: number;
  x: number;
  vz: number;
  vy: number;
  vx: number;
};

export type WellPos = { readonly x: number; readonly y: number };

type Scratch = { world: THREE.Vector3; dropWorld: THREE.Vector3 };

/** Project Pulse wells (and the group center) into NDC for flood + grab. */
function projectDropWells(
  group: THREE.Group,
  camera: THREE.Camera,
  wells: readonly WellPos[],
  scratch: Scratch,
) {
  const n = Math.min(wells.length, DROP_COUNT);
  for (let i = 0; i < n; i++) {
    const w = wells[i];
    scratch.dropWorld.set(w.x, w.y, 0);
    scratch.dropWorld.applyMatrix4(group.matrixWorld);
    scratch.dropWorld.project(camera);
    interact.dropScreen[i].x = scratch.dropWorld.x;
    interact.dropScreen[i].y = scratch.dropWorld.y;
    bloodState.dropScreen[i].x = scratch.dropWorld.x;
    bloodState.dropScreen[i].y = scratch.dropWorld.y;
  }

  group.getWorldPosition(scratch.world);
  scratch.world.project(camera);
}

function updateGrabCursor(influence: number) {
  if (influence > 0.2 || interact.grabIndex >= 0) {
    document.documentElement.style.cursor =
      pointer.down || interact.pulling ? "grabbing" : "grab";
    return;
  }
  const cur = document.documentElement.style.cursor;
  if (cur === "grab" || cur === "grabbing") {
    document.documentElement.style.cursor = "";
  }
}

/** Drag the grabbed drop; spring others back to rest. */
function stepPullAndHeal(low: boolean, dt: number) {
  if (pointer.down && interact.grabIndex >= 0) {
    const moved = Math.hypot(pointer.mx, pointer.my);
    if (moved > 2.5) interact.pulling = true;
    if (interact.pulling) {
      const g = interact.pulls[interact.grabIndex];
      const max = low ? 0.95 : 1.25;
      const len = Math.hypot(g.x, g.y);
      const resistance =
        1 - THREE.MathUtils.smoothstep(max * 0.45, max, len) * 0.82;
      g.x += pointer.mx * 0.0026 * resistance;
      g.y += -pointer.my * 0.0026 * resistance;
      clampPull(g, max);
      g.vx = 0;
      g.vy = 0;
    }
  }

  for (let i = 0; i < DROP_COUNT; i++) {
    const g = interact.pulls[i];
    const held = pointer.down && interact.grabIndex === i && interact.pulling;
    if (held) continue;

    const d = Math.hypot(g.x, g.y);
    const heal = THREE.MathUtils.lerp(
      0.55,
      1.35,
      THREE.MathUtils.smoothstep(0, 1.1, d),
    );
    g.x = THREE.MathUtils.damp(g.x, 0, heal, dt);
    g.y = THREE.MathUtils.damp(g.y, 0, heal, dt);
    g.vx = 0;
    g.vy = 0;
    if (d < 0.0015) {
      g.x = 0;
      g.y = 0;
    }
  }
}

/** Pointer gusts + leftover angular velocity on the logo group. */
function stepWindAndSpin(spin: LogoSpin, influence: number, dt: number) {
  const gustIn = pointer.down ? 0.0004 : 0.00022;
  const windMul = interact.pulling ? 0.25 : 1;
  interact.windX += pointer.mx * gustIn * influence * windMul;
  interact.windY -= pointer.my * gustIn * influence * windMul;
  interact.windX = THREE.MathUtils.clamp(interact.windX, -0.12, 0.12);
  interact.windY = THREE.MathUtils.clamp(interact.windY, -0.12, 0.12);
  interact.windX *= Math.pow(0.97, dt * 60);
  interact.windY *= Math.pow(0.97, dt * 60);

  interact.rippleAge += dt;
  pointer.clicked = false;

  const spinScale = interact.pulling ? 0.2 : 1;
  spin.vz += (pointer.mx + pointer.my * 0.2) * 0.00012 * influence * spinScale;
  spin.vy += pointer.mx * 0.00004 * influence * spinScale;
  spin.vx += pointer.my * 0.00004 * influence * spinScale;

  // Top-of-page wheel-up → spin (full strength, not pointer-near gated)
  const wheel = topSpin.impulse;
  if (wheel !== 0) {
    topSpin.impulse = 0;
    // deltaY is negative when scrolling up — flip so up spins forward
    const kick = -wheel;
    spin.vz += kick * 0.00022;
    spin.vy += kick * 0.00007;
    spin.vx += kick * 0.000035;
    interact.windX += kick * 0.00012;
    interact.windY += kick * 0.00004;
  }

  spin.vz = THREE.MathUtils.clamp(spin.vz, -0.045, 0.045);
  spin.vy = THREE.MathUtils.clamp(spin.vy, -0.02, 0.02);
  spin.vx = THREE.MathUtils.clamp(spin.vx, -0.02, 0.02);

  const decay = Math.pow(0.9, dt * 60);
  spin.vz *= decay;
  spin.vy *= decay;
  spin.vx *= decay;

  spin.z += spin.vz;
  spin.y += spin.vy;
  spin.x += spin.vx;

  pointer.mx = 0;
  pointer.my = 0;
}

/**
 * dramatic — full orbit / scroll / top-wheel spin (legacy droplet)
 * calm — muted motion (kept for optional quieter marks)
 * mark — full spin like dramatic, tight edge guard so extruded walls don’t go flat
 */
export type LogoPose = "dramatic" | "calm" | "mark";

/** Idle orbit + scroll-driven pose/scale. */
function applyScrollLayout(
  group: THREE.Group,
  spin: LogoSpin,
  low: boolean,
  dt: number,
  t: number,
  scroll: number,
  pose: LogoPose,
) {
  const calm = pose === "calm";
  const tilt = calm ? 0.28 : 1;
  const spinZ = calm ? 0.35 : 1;
  const edgeBand = calm || pose === "mark" ? 0.08 : 0.14;

  const rotZ =
    t * (calm ? 0.018 : 0.06) +
    scroll * Math.PI * (calm ? 0.55 : 2.2) +
    spin.z * spinZ +
    interact.windX * (calm ? 0.06 : 0.15);
  let rotY =
    0.35 * tilt +
    Math.sin(t * 0.32) * 0.28 * tilt +
    scroll * 0.55 * tilt +
    spin.y * spinZ +
    interact.windX * (calm ? 0.08 : 0.2);
  let rotX =
    0.38 * tilt +
    Math.cos(t * 0.26) * 0.18 * tilt +
    scroll * 0.22 * tilt +
    spin.x * spinZ +
    interact.windY * (calm ? 0.08 : 0.18);

  // Soft bias only (no hard snap). Mark/calm: tighter band for extruded walls.
  rotY = avoidEdgeOn(rotY, edgeBand);
  rotX = avoidEdgeOn(rotX, edgeBand);

  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const sizeFactor = vw < 480 ? 0.78 : vw < 768 ? 0.88 : 1;

  const targetX = low
    ? 0.2 + Math.sin(scroll * Math.PI) * 0.2
    : 0.5 + Math.sin(scroll * Math.PI) * 0.3;
  const targetY = low ? 0.15 - scroll * 0.9 : -scroll * 1.1;
  const targetScale =
    ((calm ? 1.05 : 0.98) - scroll * (calm ? 0.1 : 0.18)) * sizeFactor;

  group.rotation.z = rotZ;
  group.rotation.y = rotY;
  group.rotation.x = rotX;

  group.position.x = THREE.MathUtils.damp(group.position.x, targetX, 2, dt);
  group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 2, dt);
  const scale = THREE.MathUtils.damp(group.scale.x, targetScale, 2, dt);
  group.scale.setScalar(scale);
}

/** Per-frame sim: Pulse wells → pull/heal → wind/spin → scroll layout. */
export function stepLogoFrame(
  group: THREE.Group,
  camera: THREE.Camera,
  spin: LogoSpin,
  scratch: Scratch,
  low: boolean,
  delta: number,
  elapsed: number,
  pose: LogoPose = "dramatic",
  wells: readonly WellPos[] = PULSE_WELLS,
) {
  const dt = Math.min(delta, 0.05);
  const t = elapsed;
  const scroll = scrollState.progress;

  group.updateWorldMatrix(true, false);
  projectDropWells(group, camera, wells, scratch);

  const dx = pointer.x - scratch.world.x;
  const dy = pointer.y - scratch.world.y;
  const dist = Math.hypot(dx, dy);
  const hitRadius = low ? 0.85 : 0.55;
  const influence = Math.max(0, 1 - dist / hitRadius) ** (low ? 1.6 : 2.2);
  interact.near = influence;

  updateGrabCursor(influence);
  stepPullAndHeal(low, dt);
  stepWindAndSpin(spin, influence, dt);
  applyScrollLayout(group, spin, low, dt, t, scroll, pose);
}
