/**
 * Intro flood vacuum targets — Pulse heartbeat path (logo-local),
 * not the old blood-drop cardinal orbit.
 */
export const PULSE_WELLS = [
  { x: -0.78, y: 0.04 }, // left tip of the cut
  { x: -0.28, y: 0.42 }, // upbeat
  { x: 0.22, y: -0.48 }, // downbeat
  { x: 0.78, y: 0.04 }, // right tip
] as const;

/** Pulse palette — cyan → blue → violet → magenta (matches brand gradient). */
export const PULSE_WELL_COLORS = [
  "#00eaff",
  "#0080ff",
  "#8000ff",
  "#e619e6",
] as const;
