"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowDown, ChevronDown, ChevronUp, ChevronsDown, Cpu, GraduationCap, HeartHandshake, Leaf, Lightbulb, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { glideTo } from "@/lib/utils/scroll";
import { EVENT } from "@/config/event";
import { STORY_EN } from "@/config/i18n-pages";
import { STORY as STORY_AR, TRACKS, type TrackIcon } from "@/config/story";
import { useLang } from "@/lib/lang";
import { Logo } from "@/components/ui/Logo";
import { BladeArcArt, SkylineArt } from "./BrandArt";
import { StageBackdrop, StageFrame } from "./StageArt";
import "./story.css";

/* The stage behind every scene is in ./StageArt; the skyline and blade arc (guideline 5.1) are in ./BrandArt. */

const ICONS: Record<TrackIcon, LucideIcon> = { leaf: Leaf, bulb: Lightbulb, cpu: Cpu, handshake: HeartHandshake, cap: GraduationCap };

/** Fade/blur window: invisible → sharp → sharp → invisible across four (strictly increasing) scroll stops. */
function useWindow(p: MotionValue<number>, stops: [number, number, number, number], maxBlur = 14) {
  const opacity = useTransform(p, stops, [0, 1, 1, 0]);
  const blur = useTransform(p, stops, [maxBlur, 0, 0, maxBlur]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  const y = useTransform(p, stops, [24, 0, 0, -24]);
  return { opacity, filter, y };
}

/** Scroll progress where each scene is fully shown: intro, slogan + skyline, tracks, call-to-action. */
const STOPS: readonly number[] = [0, 0.38, 0.75, 0.97];
const nearestStop = (v: number): number => {
  let best = 0;
  STOPS.forEach((s, i) => {
    if (Math.abs(s - v) < Math.abs(STOPS[best] - v)) best = i;
  });
  return best;
};

function TrackChip({ p, i, label }: { p: MotionValue<number>; i: number; label: string }) {
  const t = TRACKS[i];
  const Icon = ICONS[t.icon];
  const start = 0.58 + i * 0.028;
  const opacity = useTransform(p, [start, start + 0.04, 0.8, 0.86], [0, 1, 1, 0]);
  const y = useTransform(p, [start, start + 0.04], [18, 0]);
  return (
    <motion.li className="track-chip" style={{ opacity, y }}>
      <span className="track-num">{i + 1}</span>
      <Icon size={18} aria-hidden="true" />
      <span>{label}</span>
    </motion.li>
  );
}

export interface ScrollStoryProps {
  /** Final title shown with the call-to-action (also the page h1 for screen readers). */
  title: string;
  /** Short line read by screen readers and shown with the event details. */
  intro: string;
  /** Extra text for screen readers only. */
  description?: string;
  /** Where the call-to-action and the "skip" pill scroll to. */
  targetHref: string;
  ctaLabel: string;
}

/**
 * Scroll-driven Modon story. A pinned stage plays scenes as the user scrolls:
 * 1. the logo inside a neon frame on the lit stage
 * 2. the light skyline draws itself (thin outlines, then reflection) and the slogan "صنّاع التميّز" sharpens out of blur
 * 3. the glass-blade arc builds up slab by slab and the award's five tracks light up one by one
 * 4. event details + the registration call-to-action
 */
export function ScrollStory({ title, intro: introText, description = "", targetHref, ctaLabel }: ScrollStoryProps) {
  const en = useLang() === "en";
  const STORY = en ? STORY_EN : STORY_AR;
  const trackLabels: readonly string[] = en ? STORY_EN.tracks : TRACKS.map((t) => t.label);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [ctaOn, setCtaOn] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  useMotionValueEvent(p, "change", (v) => {
    setCtaOn(v > 0.9);
    const i = nearestStop(v);
    setSceneIdx((prev) => (prev === i ? prev : i));
  });

  /* ---- step through scenes with the arrow keys / on-screen arrows (animated glide) ---- */
  const pending = useRef<{ progress: number; timer: ReturnType<typeof setTimeout> } | null>(null);

  const glideToProgress = useCallback((progress: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    glideTo(top + progress * (el.offsetHeight - window.innerHeight));
    // Remember the target so quick repeated presses chain instead of skipping scenes mid-glide.
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = { progress, timer: setTimeout(() => (pending.current = null), 1400) };
  }, []);

  const glideToTarget = useCallback(() => {
    const dest = document.querySelector(targetHref);
    if (dest) glideTo(dest.getBoundingClientRect().top + window.scrollY - 68);
  }, [targetHref]);

  /** dir: 1 = next scene (or the registration section after the last), -1 = previous scene. Returns true if handled. */
  const step = useCallback(
    (dir: 1 | -1): boolean => {
      const el = ref.current;
      if (!el) return false;
      const r = el.getBoundingClientRect();
      // The stage is on screen once the story reaches the page header (68px) and until it scrolls away.
      const inside = r.top <= 80 && r.bottom >= window.innerHeight - 8;
      if (!inside) return false;
      const base = pending.current?.progress ?? p.get();
      if (dir === 1) {
        const next = STOPS.find((s) => s > base + 0.02);
        if (next === undefined) glideToTarget();
        else glideToProgress(next);
        return true;
      }
      const prev = [...STOPS].reverse().find((s) => s < base - 0.02);
      if (prev === undefined) return false; // already at the first scene: let the browser scroll normally
      glideToProgress(prev);
      return true;
    },
    [glideToProgress, glideToTarget, p],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, select, [contenteditable='true']")) return;
      const dir = e.key === "ArrowDown" || e.key === "PageDown" ? 1 : e.key === "ArrowUp" || e.key === "PageUp" ? -1 : 0;
      if (dir && step(dir)) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  // background: the stage is brightest in the first and last scenes and recedes behind the artwork in between
  const stageY = useTransform(p, [0, 1], ["0%", "-3%"]);
  const stageOpacity = useTransform(p, [0, 0.1, 0.22, 0.84, 0.95], [1, 0.85, 0.35, 0.35, 0.9]);
  const frameOpacity = useTransform(p, [0, 0.07, 0.16, 0.87, 0.96], [1, 1, 0, 0, 0.75]);
  const auraOpacity = useTransform(p, [0.06, 0.2, 0.84, 0.95], [0, 1, 1, 0.35]);
  const skyOpacity = useTransform(p, [0.08, 0.14, 0.4, 0.5, 0.9], [0, 1, 1, 0.2, 0.08]);
  const skyY = useTransform(p, [0, 0.14, 0.5], [40, 0, 0]);

  // scene 1 — intro (starts visible, so non-negative ranges)
  const introOpacity = useTransform(p, [0, 0.07, 0.15], [1, 1, 0]);
  const introBlur = useTransform(p, [0, 0.07, 0.15], [0, 0, 14]);
  const introFilter = useTransform(introBlur, (b) => `blur(${b}px)`);
  const introY = useTransform(p, [0, 0.07, 0.15], [0, 0, -24]);
  const intro = { opacity: introOpacity, filter: introFilter, y: introY };
  const hint = useTransform(p, [0, 0.05], [1, 0]);

  // scene 2 — slogan
  const slogan = useWindow(p, [0.2, 0.28, 0.4, 0.47], 18);
  const sloganScale = useTransform(p, [0.2, 0.28], [0.92, 1]);

  // scene 3 — blades + tracks
  const arcOpacity = useTransform(p, [0.44, 0.5, 0.8, 0.86], [0, 1, 1, 0]);
  const tracksTitle = useWindow(p, [0.52, 0.59, 0.78, 0.84], 12);

  // scene 4 — details + call-to-action
  const ctaOpacity = useTransform(p, [0.88, 0.96], [0, 1]);
  const ctaY = useTransform(p, [0.88, 0.96], [30, 0]);

  return (
    <section ref={ref} className="story" aria-label={title}>
      <div className="story-stage">
        {/* Screen-reader / no-visual fallback content */}
        <h1 className="sr-only">{title}</h1>
        <p className="sr-only">
          {en ? EVENT.nameEn : EVENT.name} — {STORY.slogan.line1} {STORY.slogan.line2}. {introText} {description} {STORY.tracksTitle}:{" "}
          {trackLabels.join(en ? ", " : "، ")}.
        </p>

        {/* award-night stage: beams, industrial horizon, reflective floor */}
        <motion.div className="story-art" style={{ opacity: stageOpacity, y: stageY }} aria-hidden="true">
          <StageBackdrop />
        </motion.div>
        <motion.div className="story-art" style={{ opacity: frameOpacity }} aria-hidden="true">
          <StageFrame />
        </motion.div>

        {/* soft light rising from the ground */}
        <motion.div className="story-aura" style={{ opacity: auraOpacity }} aria-hidden="true" />

        {/* 3D light skyline (guideline 5.1): thin glowing outlines draw themselves, with a fading reflection */}
        <motion.div className="story-art" style={{ opacity: skyOpacity, y: skyY }} aria-hidden="true">
          <SkylineArt p={p} />
        </motion.div>

        {/* Scene 1 */}
        <motion.div className="story-center" style={intro} aria-hidden="true">
          <Logo className="story-logo" priority />
          <h2 className="story-big">{en ? EVENT.nameEn : EVENT.name}</h2>
          <p className="story-kicker">{STORY.intro.kicker}</p>
        </motion.div>
        <motion.div className="story-hint" style={{ opacity: hint }} aria-hidden="true">
          <span>{STORY.intro.hint}</span>
          <ChevronsDown size={20} />
        </motion.div>

        {/* Scene 2 — official slogan, two lines as in the guidelines */}
        <motion.div className="story-center" style={{ ...slogan, scale: sloganScale }} aria-hidden="true">
          <h2 className="story-slogan">
            <span>{STORY.slogan.line1}</span>
            <span>{STORY.slogan.line2}</span>
          </h2>
          <span className="story-rule" />
          <p className="story-sub">{STORY.sloganSub}</p>
        </motion.div>

        {/* Scene 3 — the guideline's glass-blade arc + the five tracks */}
        <motion.div className="story-art" style={{ opacity: arcOpacity }} aria-hidden="true">
          <BladeArcArt p={p} />
        </motion.div>
        <motion.div className="story-center story-center--top" style={tracksTitle} aria-hidden="true">
          <h2 className="story-big">{STORY.tracksTitle}</h2>
        </motion.div>
        <ol className="story-tracks" aria-hidden="true">
          {TRACKS.map((_, i) => (
            <TrackChip key={i} p={p} i={i} label={trackLabels[i]} />
          ))}
        </ol>

        {/* Scene 4 */}
        <motion.div
          className="story-cta"
          style={{ opacity: ctaOpacity, y: ctaY, pointerEvents: ctaOn ? "auto" : "none" }}
          aria-hidden={!ctaOn}
        >
          <p className="eyebrow">{en ? EVENT.nameEn : EVENT.name}</p>
          <h2 className="story-big">{title}</h2>
          <p className="story-sub">
            {en ? EVENT.dateEn : EVENT.date} · {en ? EVENT.venueEn : EVENT.venue}
          </p>
          <a href={targetHref} className="btn btn--primary btn--lg" tabIndex={ctaOn ? 0 : -1}>
            {ctaLabel} <ArrowDown size={20} aria-hidden="true" />
          </a>
        </motion.div>

        <nav className="story-nav" aria-label={en ? STORY_EN.navAria : "التنقل بين مشاهد المقدمة"}>
          <button type="button" className="story-arrow" aria-label={STORY.prevScene} disabled={sceneIdx === 0} onClick={() => step(-1)}>
            <ChevronUp size={20} aria-hidden="true" />
          </button>
          {STOPS.map((stop, i) => (
            <button
              key={stop}
              type="button"
              className="story-dot"
              aria-label={STORY.scenes[i]}
              aria-current={sceneIdx === i ? "step" : undefined}
              title={STORY.scenes[i]}
              onClick={() => glideToProgress(stop)}
            />
          ))}
          <button type="button" className="story-arrow" aria-label={STORY.nextScene} onClick={() => step(1)}>
            <ChevronDown size={20} aria-hidden="true" />
          </button>
        </nav>

        <a href={targetHref} className="story-skip">
          {STORY.skip}
        </a>
      </div>
    </section>
  );
}
