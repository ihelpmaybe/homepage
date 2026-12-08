"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "@/lib/gsap-boot";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HubTile } from "@/data/hubTiles";
import { prefersReducedMotion } from "@/lib/device";
import { scrollState } from "@/lib/scroll-state";
import { focusSlots } from "./videoRail/focusSlots";
import { HubSlot } from "./hubRail/HubSlot";

gsap.registerPlugin(ScrollTrigger);

type HubRailProps = {
  id: string;
  eyebrow: string;
  heading: string;
  lede: ReactNode;
  items: HubTile[];
  /** Opens Browse dialog filtered to this section when set. */
  browseSection?: string;
};

export function HubRail({
  id,
  eyebrow,
  heading,
  lede,
  items,
  browseSection,
}: HubRailProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const rail = railRef.current;
    const track = trackRef.current;
    if (!section || !rail || !track) return;

    const slots = Array.from(
      track.querySelectorAll<HTMLElement>(".hub-slot"),
    );

    if (prefersReducedMotion()) {
      rail.classList.add("video-rail-fallback");
      gsap.set(slots, { clearProps: "all" });

      const onFallbackClick = (e: Event) => {
        const slot = e.currentTarget as HTMLElement;
        if ((e.target as HTMLElement).closest("a")) return;
        slot.scrollIntoView({
          inline: "center",
          block: "nearest",
          behavior: "smooth",
        });
      };
      slots.forEach((slot) => slot.addEventListener("click", onFallbackClick));
      return () => {
        slots.forEach((slot) =>
          slot.removeEventListener("click", onFallbackClick),
        );
      };
    }

    const getDistance = () =>
      Math.max(0, track.scrollWidth - rail.clientWidth);

    let trigger: ScrollTrigger | null = null;

    const focusSlot = (slot: HTMLElement) => {
      if (!trigger) return;
      const distance = getDistance();
      if (distance <= 0) return;

      const viewportCenter = window.innerWidth * 0.5;
      const rect = slot.getBoundingClientRect();
      const slotCenter = rect.left + rect.width * 0.5;
      const currentX = Number(gsap.getProperty(track, "marginLeft")) || 0;
      const nextX = gsap.utils.clamp(
        -distance,
        0,
        currentX + (viewportCenter - slotCenter),
      );
      const progress = -nextX / distance;
      const scrollY =
        trigger.start + (trigger.end - trigger.start) * progress;

      if (scrollState.lenis) {
        scrollState.lenis.scrollTo(scrollY, { duration: 0.85 });
      } else {
        window.scrollTo({ top: scrollY, behavior: "smooth" });
      }
    };

    const onSlotClick = (e: Event) => {
      const slot = e.currentTarget as HTMLElement;
      if ((e.target as HTMLElement).closest("a")) return;
      if (slot.classList.contains("is-focused")) return;
      e.preventDefault();
      focusSlot(slot);
    };

    const scrubFocus = () => focusSlots(slots, undefined, { immediate: true });

    const ctx = gsap.context(() => {
      gsap.set(track, { marginLeft: 0 });
      scrubFocus();

      const tween = gsap.to(track, {
        marginLeft: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(getDistance(), 1)}`,
          pin: true,
          pinSpacing: true,
          pinType: "fixed",
          // Tight scrub = no catch-up jump when the pin releases at the bottom
          scrub: true,
          fastScrollEnd: true,
          anticipatePin: 0,
          invalidateOnRefresh: true,
          onUpdate: scrubFocus,
          onRefresh: scrubFocus,
          onLeave: scrubFocus,
          onLeaveBack: scrubFocus,
        },
      });
      trigger = tween.scrollTrigger ?? null;
    }, section);

    slots.forEach((slot) => slot.addEventListener("click", onSlotClick));

    let refreshTimer: ReturnType<typeof setTimeout> | null = null;
    const refresh = () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        ScrollTrigger.refresh();
        scrubFocus();
      }, 120);
    };
    window.addEventListener("load", refresh);
    const ro = new ResizeObserver(refresh);
    ro.observe(track);
    ro.observe(rail);
    requestAnimationFrame(refresh);

    return () => {
      window.removeEventListener("load", refresh);
      if (refreshTimer) clearTimeout(refreshTimer);
      slots.forEach((slot) => slot.removeEventListener("click", onSlotClick));
      ro.disconnect();
      ctx.revert();
    };
  }, [items.length]);

  return (
    <section
      ref={sectionRef}
      id={id}
      className="section section-videos section-videos-pin"
    >
      <div className="videos-pin-inner">
        <div className="section-inner videos-heading">
          <p className="eyebrow">{eyebrow}</p>
          <h2>{heading}</h2>
          <p className="lede">{lede}</p>
          {browseSection ? (
            <p className="hub-browse-cta">
              <button
                type="button"
                className="btn btn-blood hub-browse-btn"
                onClick={() => {
                  const api = (
                    window as Window & {
                      IHMB_CHROME?: {
                        openBrowse?: (section?: string) => void;
                      };
                    }
                  ).IHMB_CHROME;
                  api?.openBrowse?.(browseSection);
                }}
              >
                <span className="btn-blood-fill" aria-hidden="true">
                  <span className="btn-blood-wave" />
                </span>
                <span className="btn-blood-label">Browse all tools</span>
              </button>
            </p>
          ) : null}
        </div>

        <div ref={railRef} className="video-rail hub-rail">
          <div ref={trackRef} className="video-track hub-track">
            {items.map((tile) => (
              <HubSlot key={tile.id} tile={tile} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
