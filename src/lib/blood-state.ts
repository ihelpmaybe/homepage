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
 * - Once seen → localStorage so a new tab / next day does not replay the black lock.
 */

export type IntroPhase = "boot" | "words" | "brand" | "red" | "suck" | "done";

/** Persists across tabs and sessions. sessionStorage kept as a one-way migrate read. */
export const INTRO_SEEN_KEY = "ihmb-intro-seen";

/** In-memory mirror (soft nav keeps the module alive). */
let introSeen = false;

function readPersistedIntroSeen(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (localStorage.getItem(INTRO_SEEN_KEY) === "1") return true;
    if (sessionStorage.getItem(INTRO_SEEN_KEY) === "1") {
      try {
        localStorage.setItem(INTRO_SEEN_KEY, "1");
      } catch {
        /* ignore migrate write */
      }
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function writePersistedIntroSeen() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    /* private mode / quota — try session, then memory flag still works for soft nav */
  }
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    /* ignore */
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

/** Remember so refresh / new tabs / Contact / Policy remounts never replay. */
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
