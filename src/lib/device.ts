/** Client-only device / performance hints for the 3D experience. */

export type PerfTier = "high" | "low";

/**
 * Heuristic — not a GPU probe.
 *
 * "low" means: treat as constrained (shorter intro, simpler scroll, tighter logo layout).
 * Touch *laptops* with a fine pointer stay on "high" unless narrow / save-data / low-mem.
 * Result is stable for the page session (callers typically read once in useEffect).
 */
export function getPerfTier(): PerfTier {
  if (typeof window === "undefined") return "high";

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.matchMedia("(max-width: 767px)").matches;
  const saveData =
    "connection" in navigator &&
    Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData,
    );
  const lowMem =
    "deviceMemory" in navigator &&
    typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory ===
      "number" &&
    ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <=
      4;

  // Coarse pointer ≈ phone/tablet. Fine + touch (many laptops) stays high.
  if (coarse || narrow || saveData || lowMem) return "low";
  return "high";
}

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
