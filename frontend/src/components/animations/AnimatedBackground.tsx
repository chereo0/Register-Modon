"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/** Slow gradient orbs + faint skyline lines. Orbs are CSS-animated (cheap); parallax is scroll-driven. */
export function AnimatedBackground() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const lift = useTransform(scrollY, [0, 800], [0, reduce ? 0 : -120]);

  return (
    <div className="bg-layer" aria-hidden="true">
      <motion.div className="bg-parallax" style={{ y: lift }}>
        <span className="orb orb--a" />
        <span className="orb orb--b" />
        <span className="orb orb--c" />
      </motion.div>
      <svg className="bg-grid" width="100%" height="100%">
        <defs>
          <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M64 0H0V64" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  );
}
