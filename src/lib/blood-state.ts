/**
 * Shared intro ↔ flood ↔ logo state.
 *
 * Module-level on purpose (R3F + Splash + BloodFlood must stay in sync without
 * React context re-renders every frame). Soft navigations keep this module alive.
 *
 * Rules for new work:
 * - Splash owns writes to `phase` / `red` / `absorb`.
 * - Scene marks / BloodFlood only read (except dropScreen positions).
 * - Always call `resetBloodVisuals()` if you abort the intro early.
 * - Once seen in this tab → sessionStorage so refresh / back never replay.
 */

export type IntroPhase = "boot" | "words" | "brand" | "red" | "suck" | "done";

/** Tab session — survives refresh + history back; clears when the tab closes. */
export const INTRO_SEEN_KEY = "ihmb-intro-seen";

/** In-memory mirror (soft nav keeps the module alive). */
let introSeen = false;

function readPersistedIntroSeen(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function writePersistedIntroSeen() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    /* private mode / quota — memory flag still works for soft nav */
  }
}

export const bloodState = {
  /** NDC screen positions of each drop (updated by logo frame). */
  dropScreen: [
    { x: 0.25, y: 0.15 },
    { x: -0.15, y: 0.35 },
    { x: -0.35, y: -0.1 },
    { x: 0.1, y: -0.3 },
  ],
  /** 0–1 how far the splash has turned red / flooded. */
  red: 0,
  /** 0–1 how hard the flood is being sucked into the drops. */
  absorb: 0,
  /** Current intro stage. */
  phase: "boot" as IntroPhase,
};

/** Clear flood visuals without claiming the intro is finished. */
export function resetBloodVisuals() {
  bloodState.red = 0;
  bloodState.absorb = 0;
}

/** Remember for this tab so refresh / Contact / Policy remounts never replay. */
export function markIntroSeen() {
  introSeen = true;
  writePersistedIntroSeen();
}

/**
 * Soft-nav friendly: mark intro done without a full reload.
 * Call before client-navigating back to `/` from Policy etc.
 */
export function skipIntroNow() {
  bloodState.phase = "done";
  resetBloodVisuals();
  markIntroSeen();
  if (typeof document !== "undefined") {
    document.documentElement.classList.add("intro-done", "intro-instant");
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }
}

export function hasSeenIntro() {
  if (typeof window === "undefined") return false;
  if (introSeen || readPersistedIntroSeen()) {
    introSeen = true;
    return true;
  }
  if (bloodState.phase === "done") return true;
  if (document.documentElement.classList.contains("intro-done")) return true;
  return false;
}
