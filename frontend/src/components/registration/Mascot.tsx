"use client";

import { motion, useReducedMotion } from "motion/react";

export type Mood =
  | "idle" // blinking, waiting
  | "watch" // a field is focused: eyes follow the caret
  | "privacy" // sensitive field: covers its eyes
  | "star" // hovering the submit button
  | "checking" // submitting
  | "worried" // validation / submit error
  | "love" // just registered
  | "content" // settled after success
  | "sleepy"; // idle for a while

/** 7×7 LED-dot bitmaps for the eyes. */
const BITMAPS = {
  open: ["..XXX..", ".XXXXX.", "XXXXXXX", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX.."],
  half: [".......", ".......", ".......", "XXXXXXX", ".......", ".......", "......."],
  heart: [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X...", "......."],
  star: ["X..X..X", ".X.X.X.", "..XXX..", "XXXXXXX", "..XXX..", ".X.X.X.", "X..X..X"],
  cross: ["X.....X", ".X...X.", "..X.X..", "...X...", "..X.X..", ".X...X.", "X.....X"],
  ring: ["..XXX..", ".X...X.", "X.....X", "X.....X", "X.....X", ".X...X.", "..XXX.."],
  arc: [".......", "..XXX..", ".X...X.", "X.....X", ".......", ".......", "......."],
} as const;

type BitmapName = keyof typeof BITMAPS;

const EYES: Record<Mood, BitmapName> = {
  idle: "open",
  watch: "open",
  privacy: "open",
  star: "star",
  checking: "ring",
  worried: "cross",
  love: "heart",
  content: "arc",
  sleepy: "half",
};

const PITCH = 5;
const DOT_R = 1.9;

function dotsFor(name: BitmapName) {
  const dots: { x: number; y: number }[] = [];
  BITMAPS[name].forEach((row, y) => {
    [...row].forEach((c, x) => {
      if (c === "X") dots.push({ x: x * PITCH, y: y * PITCH });
    });
  });
  return dots;
}

const DOTS = Object.fromEntries((Object.keys(BITMAPS) as BitmapName[]).map((k) => [k, dotsFor(k)])) as Record<
  BitmapName,
  { x: number; y: number }[]
>;

const CENTERS = [48, 92] as const;
const EYE_Y = 59;

/** Decorative companion that reacts to the form. Purely visual: all state is also conveyed in text. */
export function Mascot({ mood, lookX = 0, lookY = 0.6 }: { mood: Mood; lookX?: number; lookY?: number }) {
  const reduce = useReducedMotion();
  const covering = mood === "privacy";
  const asleep = mood === "sleepy";
  const eye = EYES[mood];
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 220, damping: 22 };
  const blinks = !reduce && (mood === "idle" || mood === "watch");

  return (
    <div className="mascot" aria-hidden="true">
      <motion.svg
        viewBox="0 0 140 110"
        width="100%"
        animate={mood === "worried" && !reduce ? { x: [0, -4, 4, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.45 }}
      >
        {/* antenna */}
        <line x1="70" y1="10" x2="70" y2="20" stroke="#b9c8d6" strokeWidth="3" strokeLinecap="round" />
        <circle cx="70" cy="7" r="4.5" fill={asleep ? "#7d8389" : "#96d9e8"} />
        {/* ears */}
        <rect x="3" y="50" width="9" height="24" rx="4.5" fill="#d8dfe2" />
        <rect x="128" y="50" width="9" height="24" rx="4.5" fill="#d8dfe2" />
        {/* head */}
        <rect x="9" y="19" width="122" height="84" rx="30" fill="#f6f9fc" stroke="#d8dfe2" strokeWidth="1.5" />
        {/* screen */}
        <rect x="21" y="30" width="98" height="60" rx="20" fill="#0b2340" />

        {/* eyes */}
        <motion.g animate={{ x: lookX * 7, y: lookY * 5 }} transition={spring}>
          {CENTERS.map((cx) => (
            <motion.g
              key={`${cx}-${eye}`}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              initial={reduce ? false : { opacity: 0, scale: 0.7 }}
              animate={
                mood === "checking" && !reduce
                  ? { opacity: 1, scale: 1, rotate: 360 }
                  : mood === "love" && !reduce
                    ? { opacity: 1, scale: [1, 1.15, 1] }
                    : blinks
                      ? { opacity: 1, scale: 1, scaleY: [1, 1, 0.1, 1] }
                      : { opacity: 1, scale: 1, rotate: 0 }
              }
              transition={
                mood === "checking" && !reduce
                  ? { rotate: { repeat: Infinity, duration: 1.1, ease: "linear" }, duration: 0.2 }
                  : mood === "love" && !reduce
                    ? { scale: { repeat: Infinity, duration: 0.9 }, duration: 0.2 }
                    : blinks
                      ? { scaleY: { repeat: Infinity, duration: 4, times: [0, 0.94, 0.97, 1] }, duration: 0.2 }
                      : { duration: 0.2 }
              }
            >
              <g transform={`translate(${cx - 15} ${EYE_Y - 15})`} fill={asleep ? "#7d8389" : "#96d9e8"}>
                {DOTS[eye].map((d) => (
                  <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={DOT_R} />
                ))}
              </g>
            </motion.g>
          ))}
        </motion.g>

        {/* hands: rest on the card edge, rise to cover the eyes on private fields */}
        {[31, 75].map((x) => (
          <motion.rect
            key={x}
            x={x}
            width="34"
            rx="12"
            fill="#ffffff"
            stroke="#d8dfe2"
            strokeWidth="1.5"
            animate={covering ? { y: 40, height: 38 } : { y: 94, height: 15 }}
            transition={spring}
          />
        ))}
      </motion.svg>
    </div>
  );
}
