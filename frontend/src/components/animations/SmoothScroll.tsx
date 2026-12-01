"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { setLenis } from "@/lib/utils/scroll";

/** Lenis smooth scrolling. Skipped entirely when the user prefers reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    // not inside the embedded form: the surrounding page does the scrolling
    if (window.self !== window.top) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ duration: 1.1, anchors: true });
    setLenis(lenis);
    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });

    return () => {
      cancelAnimationFrame(frame);
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return null;
}
