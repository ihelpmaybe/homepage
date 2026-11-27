import {
  bloodState,
  markIntroSeen,
  resetBloodVisuals,
} from "@/lib/blood-state";
import { unlockScroll } from "@/lib/scroll-to";

export function finishIntro(instant: boolean) {
  bloodState.phase = "done";
  resetBloodVisuals();
  unlockScroll();
  document.documentElement.classList.add("intro-done");
  if (instant) document.documentElement.classList.add("intro-instant");
  markIntroSeen();
}
