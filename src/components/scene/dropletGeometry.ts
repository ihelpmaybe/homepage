/**
 * Softly bias angles away from ±90° (mark / droplet looks flat edge-on).
 * Continuous remap — no hard jump when entering the band (that felt like a snap).
 */
export function avoidEdgeOn(angle: number, deadZone = 0.14) {
  const halfPi = Math.PI / 2;
  const k = Math.round(angle / halfPi);
  if (Math.abs(k) % 2 !== 1) return angle;

  const center = k * halfPi;
  const d = angle - center;
  const ad = Math.abs(d);
  if (ad >= deadZone || ad < 1e-6) return angle;

  // Compress toward band edge; matches outside at |d|=deadZone (C0).
  const t = ad / deadZone;
  const soft = 0.45;
  const pushed = deadZone * (soft + (1 - soft) * t * t);
  return center + Math.sign(d) * pushed;
}
