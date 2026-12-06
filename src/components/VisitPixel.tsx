"use client";

import { useEffect } from "react";
import { loadVisitPixel } from "@/lib/visitPixel";

/** Boots the hub visit pixel once per page load. */
export function VisitPixel() {
  useEffect(() => {
    loadVisitPixel("hub");
  }, []);
  return null;
}
