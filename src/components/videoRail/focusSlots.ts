import gsap from "gsap";

/** Center-weighted scale/opacity for rail cards. Never transform embed frames. */
export function focusSlots(
  slots: HTMLElement[],
  onActiveIndex?: (index: number) => void,
  opts?: { immediate?: boolean },
) {
  const center = window.innerWidth * 0.5;
  const mobile = window.innerWidth < 768;
  const falloff = window.innerWidth * (mobile ? 0.85 : 0.72);
  const scaleMin = mobile ? 0.7 : 0.62;
  const scaleMax = mobile ? 1 : 1.03;
  // Scrub updates must be instant — lagged tweens fight pin release and jump
  const duration = opts?.immediate ? 0 : 0.28;

  let bestIndex = 0;
  let bestEase = -1;

  slots.forEach((slot, index) => {
    const rect = slot.getBoundingClientRect();
    const slotCenter = rect.left + rect.width * 0.5;
    const t = 1 - Math.min(Math.abs(slotCenter - center) / falloff, 1);
    const ease = 1 - Math.pow(1 - t, 2.4);
    const scale = scaleMin + ease * (scaleMax - scaleMin);
    const opacity = 0.25 + ease * 0.75;
    const z = Math.round(ease * 20);
    const focused = ease > 0.82;

    if (ease > bestEase) {
      bestEase = ease;
      bestIndex = index;
    }

    slot.classList.toggle("is-focused", focused);
    const frame = slot.querySelector<HTMLElement>(".video-frame");
    const iframe = slot.querySelector("iframe");
    const hasEmbed = Boolean(iframe);
    if (iframe) {
      iframe.style.pointerEvents = focused ? "auto" : "none";
    }

    gsap.set(slot, { clearProps: "transform" });
    if (duration === 0) {
      gsap.set(slot, { opacity, zIndex: z });
    } else {
      gsap.to(slot, {
        opacity,
        zIndex: z,
        duration,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    if (frame) {
      if (hasEmbed) {
        gsap.set(frame, { clearProps: "transform" });
      } else if (duration === 0) {
        gsap.set(frame, { scale, transformOrigin: "center bottom" });
      } else {
        gsap.to(frame, {
          scale,
          transformOrigin: "center bottom",
          duration,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    }
  });

  onActiveIndex?.(bestIndex);
}
