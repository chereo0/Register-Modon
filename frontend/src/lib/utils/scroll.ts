import type Lenis from "lenis";
import { animate } from "motion";

/** Holds the page's smooth-scroll instance so components can glide to a position (set by <SmoothScroll />). */
let lenis: Lenis | null = null;
export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Smoothly scrolls the window to a vertical position (animated; falls back to a tween without Lenis). */
export function glideTo(y: number, duration = 1.25) {
  const target = Math.max(0, Math.round(y));
  if (lenis) {
    lenis.scrollTo(target, { duration, easing: easeInOut });
    return;
  }
  animate(window.scrollY, target, { duration, ease: easeInOut, onUpdate: (v) => window.scrollTo(0, v) });
}
