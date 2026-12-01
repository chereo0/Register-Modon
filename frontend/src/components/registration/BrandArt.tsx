"use client";

import { motion, useTransform, type MotionValue } from "motion/react";

/* ------------------------------------------------------------------------------------------------
 * Vector versions of the two motifs in the Modon Brand Guidelines 5.1 (dark theme).
 * Tower corners are traced from the official pattern artwork (الأنماط.ai) and verified against it;
 * the blade arc follows the guideline's dark panel. Vector = crisp at any screen size.
 * ---------------------------------------------------------------------------------------------- */

/* ================================================================== 3D light skyline */

const GROUND = 818; // base line of the towers in artwork coordinates

interface TowerDef {
  d: string;
  paint: "violet" | "teal" | "slate" | "blue";
  /** horizontal offset: the two groups are spread a little so the slogan sits in the gap */
  dx: number;
}

const TOWERS: TowerDef[] = [
  { d: "M266 395 L369 436 L369 541 L318 517 L318 815 L200 821 L200 511 L267 489 Z", paint: "violet", dx: -70 },
  { d: "M383 571 L428 593 L428 666 L402 653 L402 809 L345 813 L345 675 L385 655 Z", paint: "teal", dx: -70 },
  { d: "M673 559 L731 526 L731 589 L774 604 L774 817 L699 813 L699 610 L673 627 Z", paint: "slate", dx: 70 },
  { d: "M671 729 L709 712 L709 747 L730 756 L730 814 L671 811 Z", paint: "slate", dx: 70 },
  { d: "M806 593 L874 559 L874 641 L923 660 L923 818 L835 815 L835 646 L806 664 Z", paint: "blue", dx: 70 },
];

/** top highlight → body colour → fading foot, per tower family */
const PAINT: Record<TowerDef["paint"], [string, string, string]> = {
  violet: ["#e4e0ff", "#6f5fe8", "#4a44a8"],
  teal: ["#dcf7fa", "#5cb2c4", "#2f6a7e"],
  slate: ["#e2e5ff", "#7b7fd0", "#47507f"],
  blue: ["#dcefff", "#4593e0", "#2c5c8f"],
};

function Tower({ p, def, i, glow }: { p: MotionValue<number>; def: TowerDef; i: number; glow: boolean }) {
  const start = 0.1 + i * 0.035;
  const draw = useTransform(p, [start, start + 0.13], [0, 1]);
  const stroke = `url(#sky-${def.paint})`;
  return (
    <g transform={`translate(${def.dx} 0)`}>
      {glow && (
        <motion.path d={def.d} fill="none" stroke={stroke} strokeWidth={7} strokeOpacity={0.42} strokeLinejoin="round" filter="url(#sky-blur)" style={{ pathLength: draw }} />
      )}
      <motion.path d={def.d} fill="none" stroke={stroke} strokeWidth={3} strokeLinejoin="round" style={{ pathLength: draw }} />
      {/* thin bright core: gives the glassy neon edge of the guideline */}
      <motion.path d={def.d} fill="none" stroke="#fff" strokeWidth={0.8} strokeOpacity={0.6} strokeLinejoin="round" style={{ pathLength: draw }} />
    </g>
  );
}

export function SkylineArt({ p }: { p: MotionValue<number> }) {
  const reflection = useTransform(p, [0.26, 0.38], [0, 1]);
  return (
    <svg className="story-sky" viewBox="100 360 920 580" preserveAspectRatio="xMidYMax meet">
      <defs>
        {(Object.keys(PAINT) as TowerDef["paint"][]).map((k) => (
          <linearGradient key={k} id={`sky-${k}`} gradientUnits="userSpaceOnUse" x1="0" y1="395" x2="0" y2={GROUND}>
            <stop offset="0%" stopColor={PAINT[k][0]} />
            <stop offset="45%" stopColor={PAINT[k][1]} />
            <stop offset="100%" stopColor={PAINT[k][2]} />
          </linearGradient>
        ))}
        <filter id="sky-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="sky-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.6 2.4" />
        </filter>
        <linearGradient id="sky-fade" gradientUnits="userSpaceOnUse" x1="0" y1={GROUND - 6} x2="0" y2={GROUND + 100}>
          <stop offset="0%" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="sky-mask" maskUnits="userSpaceOnUse" x="60" y={GROUND - 2} width="1000" height="130">
          <rect x="60" y={GROUND - 2} width="1000" height="130" fill="url(#sky-fade)" />
        </mask>
      </defs>

      {/* mirrored reflection, fading quickly below the ground line */}
      <motion.g mask="url(#sky-mask)" style={{ opacity: reflection }}>
        <g transform={`translate(0 ${GROUND * 2 + 2}) scale(1 -1)`} filter="url(#sky-soft)">
          {TOWERS.map((def, i) => (
            <Tower key={def.d} p={p} def={def} i={i} glow={false} />
          ))}
        </g>
      </motion.g>

      {TOWERS.map((def, i) => (
        <Tower key={def.d} p={p} def={def} i={i} glow />
      ))}
    </svg>
  );
}

/* ================================================================== glass blade arc */

/** [x, y, width, height, tilt°, top colour, bottom colour, opacity] — left to right across the arc */
type BladeDef = [number, number, number, number, number, string, string, number];

const BLADE_DEFS: BladeDef[] = [
  [-46, 292, 26, 70, -28, "#2a6080", "#0e2a48", 0.18],
  [-22, 254, 28, 84, -26, "#2a6280", "#0e2a48", 0.3],
  [0, 214, 29, 82, -23, "#2b6a86", "#0f2c4a", 0.42],
  [5, 158, 30, 112, -20, "#2f7390", "#102d4e", 0.66],
  [28, 134, 30, 118, -17, "#26668c", "#0f2b50", 0.82],
  [55, 118, 37, 117, -13, "#2b5fa6", "#0f2658", 0.95],
  [84, 104, 36, 118, -9, "#2447a4", "#0b1c55", 1],
  [119, 97, 33, 119, -5, "#2b55b8", "#0b1c55", 1],
  [154, 94, 33, 122, 0, "#27a3dd", "#0c3a66", 1],
  [187, 100, 31, 121, 5, "#37a0c8", "#10395f", 0.96],
  [217, 110, 30, 121, 10, "#8aa4cb", "#233c62", 0.9],
  [244, 124, 33, 119, 15, "#98a3cc", "#2a3a62", 0.82],
  [270, 142, 33, 120, 20, "#8d93bf", "#26355a", 0.72],
  [297, 166, 30, 117, 25, "#6f8db6", "#203356", 0.58],
  [314, 192, 32, 108, 29, "#5a7ba3", "#1b2e50", 0.4],
  [334, 224, 28, 92, 32, "#4c6c94", "#172a4a", 0.26],
  [350, 256, 26, 78, 34, "#41618a", "#152746", 0.15],
];

/** One slab: slanted, with the stepped head of the logo's towers (as drawn in the guideline). */
const slab = (w: number, h: number) =>
  `M0 ${0.12 * h} L${0.64 * w} 0 L${0.62 * w} ${0.27 * h} L${w} ${0.37 * h} L${0.86 * w} ${h} L${0.16 * w} ${0.87 * h} L${0.2 * w} ${0.4 * h} L0 ${0.31 * h} Z`;

function Blade({ p, i }: { p: MotionValue<number>; i: number }) {
  const [x, y, w, h, tilt, top, bottom, alpha] = BLADE_DEFS[i];
  const start = 0.46 + (BLADE_DEFS.length - 1 - i) * 0.008; // reveal from the right (Arabic reading order)
  const rise = useTransform(p, [start, start + 0.07], [26, 0]);
  const show = useTransform(p, [start, start + 0.04], [0, alpha]);
  const d = slab(w, h);
  return (
    <motion.g style={{ y: rise, opacity: show }}>
      <linearGradient id={`blade-fill-${i}`} x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0%" stopColor={top} stopOpacity="0.96" />
        <stop offset="42%" stopColor={bottom} stopOpacity="0.94" />
        <stop offset="72%" stopColor={top} stopOpacity="0.55" />
        <stop offset="100%" stopColor={bottom} stopOpacity="0.15" />
      </linearGradient>
      <g transform={`translate(${x} ${y}) rotate(${tilt} ${w / 2} ${h / 2})`}>
        {/* side face: the thickness of the glass */}
        <path d={d} transform="translate(-3.2 1.4)" fill={top} fillOpacity={0.28} stroke="url(#blade-edge)" strokeWidth={0.7} />
        <path d={d} fill={`url(#blade-fill-${i})`} stroke="url(#blade-edge)" strokeWidth={1.1} strokeLinejoin="round" />
        <path d={`M${0.13 * w} ${0.36 * h} L${0.27 * w} ${0.8 * h}`} stroke="#dff3ff" strokeOpacity={0.28} strokeWidth={0.8} />
      </g>
    </motion.g>
  );
}

export function BladeArcArt({ p }: { p: MotionValue<number> }) {
  const drift = useTransform(p, [0.46, 0.86], [14, -14]);
  return (
    <svg className="story-arc" viewBox="-60 74 470 292" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="blade-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e6f6ff" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#9ccdee" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#9ccdee" stopOpacity="0.04" />
        </linearGradient>
        {/* the lower ends of the arc melt into the dark, as in the guideline */}
        <linearGradient id="arc-fade" gradientUnits="userSpaceOnUse" x1="0" y1="236" x2="0" y2="356">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="100%" stopColor="#000" />
        </linearGradient>
        <mask id="arc-mask" maskUnits="userSpaceOnUse" x="-70" y="60" width="500" height="320">
          <rect x="-70" y="60" width="500" height="320" fill="url(#arc-fade)" />
        </mask>
      </defs>
      <g mask="url(#arc-mask)">
        <motion.g style={{ x: drift }}>
          {BLADE_DEFS.map((def, i) => (
            <Blade key={def[0]} p={p} i={i} />
          ))}
        </motion.g>
      </g>
    </svg>
  );
}
