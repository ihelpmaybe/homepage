"use client";

import { useEffect } from "react";
import { skipIntroNow } from "@/lib/blood-state";

/** Subpages skip the home splash — show the shell immediately. */
export function SkipIntro() {
  useEffect(() => {
    skipIntroNow();
  }, []);
  return null;
}
