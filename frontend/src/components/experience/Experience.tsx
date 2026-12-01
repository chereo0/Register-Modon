"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { ChevronDown, ChevronUp, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { RegistrationLinks } from "@/components/client/RegistrationLinks";
import type { CategoryId } from "@/types";
import { RegisterPanel } from "./RegisterPanel";
import { CLIENT_SCENES, SCENES, type Scene } from "./scenes";
import "./experience.css";

const EASE = [0.76, 0, 0.24, 1] as const;
const LAST = SCENES.length - 1;
const pad = (n: number) => String(n).padStart(2, "0");

const rise = {
  hidden: { opacity: 0, y: 60, rotateX: -35 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] as const } },
  gone: { opacity: 0, y: -30, transition: { duration: 0.3 } },
};
const group = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.25 } }, gone: {} };

function Picture({ scene, eager }: { scene: Scene; eager?: boolean }) {
  return (
    <picture>
      {scene.imageMobile && <source media="(max-aspect-ratio: 4/5)" srcSet={scene.imageMobile} />}
      <img src={scene.image} alt="" style={{ objectPosition: scene.focus }} loading={eager ? "eager" : "lazy"} draggable={false} />
    </picture>
  );
}

/** Loading screen: the logo and a real percentage while the scene pictures download. */
function Loader({ onDone }: { onDone: () => void }) {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const files = SCENES.map((s) => (s.imageMobile && window.matchMedia("(max-aspect-ratio: 4/5)").matches ? s.imageMobile : s.image));
    let loaded = 0;
    files.forEach((src) => {
      const img = new Image();
      img.onload = img.onerror = () => loaded++;
      img.src = src;
    });
    const began = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const elapsed = now - began;
      // never faster than 2.2 s, so the opening shot can be seen; never stuck longer than 8 s
      const real = elapsed > 8000 ? 100 : (loaded / files.length) * 100;
      const value = Math.floor(Math.min(real, (elapsed / 2200) * 100));
      setPercent(value);
      if (value >= 100) onDone();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onDone]);

  return (
    <motion.div className="xp-loader" exit={{ opacity: 0, scale: 1.08 }} transition={{ duration: 0.7, ease: EASE }}>
      <div className="xp-loader-art" style={{ transform: `scale(${1.5 - percent * 0.005})` }}>
        <Picture scene={SCENES[0]} eager />
      </div>
      <Logo className="xp-loader-logo" priority />
      <p className="xp-percent" role="status" aria-label="جارٍ التحميل">
        {percent}
        <small>%</small>
      </p>
    </motion.div>
  );
}

interface Flight {
  to: number;
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * A page that never scrolls: full-screen scenes that fly into one another. The card in the middle
 * previews the next scene and grows to fill the screen when chosen. Wheel, swipe and arrow keys work too.
 */
export function Experience({ category, client = false }: { category?: CategoryId; client?: boolean }) {
  const scenes = client ? CLIENT_SCENES : SCENES;
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [index, setIndex] = useState(0);
  const [flight, setFlight] = useState<Flight | null>(null);
  /** true when the current scene was reached through the portal (it is already full screen) */
  const [flown, setFlown] = useState(false);
  const [paused, setPaused] = useState(false);
  const portal = useRef<HTMLButtonElement>(null);
  const lockedUntil = useRef(0);

  const scene = scenes[index];
  const next = index < LAST ? scenes[index + 1] : null;

  // the picture leans gently towards the pointer
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 40, damping: 18 });
  const y = useSpring(py, { stiffness: 40, damping: 18 });

  const go = useCallback(
    (to: number) => {
      if (!ready || to === index || to < 0 || to > LAST || performance.now() < lockedUntil.current) return;
      lockedUntil.current = performance.now() + 1300;
      const card = portal.current?.getBoundingClientRect();
      if (to === index + 1 && card && card.width > 0 && !reduce) {
        setFlight({ to, top: card.top, left: card.left, width: card.width, height: card.height });
      } else {
        setFlown(false);
        setIndex(to);
      }
    },
    [index, ready, reduce],
  );

  useEffect(() => {
    // the form scrolls by itself; gestures that start on it must not change the scene
    const inForm = (t: EventTarget | null) => t instanceof Element && !!t.closest("[data-xp-scroll], input, textarea, select");
    const onWheel = (e: WheelEvent) => {
      if (!inForm(e.target) && Math.abs(e.deltaY) > 24) go(index + (e.deltaY > 0 ? 1 : -1));
    };
    const onKey = (e: KeyboardEvent) => {
      if (inForm(e.target)) return;
      const dir = ["ArrowDown", "PageDown", "ArrowLeft"].includes(e.key) ? 1 : ["ArrowUp", "PageUp", "ArrowRight"].includes(e.key) ? -1 : 0;
      if (dir) {
        e.preventDefault();
        go(index + dir);
      }
    };
    let startY: number | null = null;
    const onTouchStart = (e: TouchEvent) => (startY = inForm(e.target) ? null : e.touches[0].clientY);
    const onTouchEnd = (e: TouchEvent) => {
      if (startY === null) return;
      const moved = startY - e.changedTouches[0].clientY;
      if (Math.abs(moved) > 60) go(index + (moved > 0 ? 1 : -1));
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [go, index]);

  const finishLoading = useCallback(() => setReady(true), []);

  return (
    <main
      id="main"
      className={`xp ${paused ? "is-paused" : ""}`}
      onPointerMove={(e) => {
        if (reduce || paused || e.pointerType !== "mouse") return;
        px.set((e.clientX / window.innerWidth - 0.5) * -22);
        py.set((e.clientY / window.innerHeight - 0.5) * -16);
      }}
    >
      {/* picture of the current scene */}
      <motion.div className="xp-stage" style={{ x, y }} aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.div
            key={scene.id}
            className="xp-bg"
            initial={reduce || flown ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.35 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 1.5, transition: { duration: flown ? 0 : 0.9, ease: EASE } }}
            transition={{ duration: reduce ? 0 : 1.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <Picture scene={scene} eager />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div className="xp-shade" aria-hidden="true" />

      <header className="xp-top">
        <button type="button" className="xp-brand" onClick={() => go(0)} aria-label="العودة إلى البداية">
          <Logo priority />
        </button>
        <nav className="xp-pills" aria-label="روابط سريعة">
          <button type="button" aria-current={scene.id === "register" ? "page" : undefined} onClick={() => go(LAST)}>
            {client ? "روابط التسجيل" : "سجّل الآن"}
          </button>
          <Link href={category ? `/status/${category}` : "/status"}>متابعة الطلب</Link>
        </nav>
      </header>

      <nav className="xp-index" aria-label="المشاهد">
        {scenes.map((s, i) => (
          <button key={s.id} type="button" aria-current={i === index ? "step" : undefined} onClick={() => go(i)}>
            <i aria-hidden="true" />
            <span>{s.name}</span>
          </button>
        ))}
      </nav>

      <AnimatePresence mode="wait">
        {ready && !flight && (
          <motion.section key={scene.id} className={`xp-scene xp-scene--${scene.id}`} variants={group} initial={reduce ? "show" : "hidden"} animate="show" exit="gone" aria-labelledby="xp-title">
            <div className="xp-heading">
              <motion.p variants={rise} className="xp-lead">
                {scene.lead}
              </motion.p>
              <motion.h1 variants={rise} id="xp-title" className="xp-title">
                {scene.title}
              </motion.h1>
            </div>

            {scene.facts.length > 0 && (
              <dl className="xp-facts">
                {scene.facts.map(([label, value]) => (
                  <motion.div variants={rise} key={value}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </motion.div>
                ))}
              </dl>
            )}

            {scene.id === "register" && (
              <motion.div variants={rise} className="xp-register">
                {client ? (
                  <div className="xp-form xp-links" data-xp-scroll data-lenis-prevent>
                    <RegistrationLinks />
                  </div>
                ) : (
                  <RegisterPanel category={category} />
                )}
              </motion.div>
            )}

            {next && (
              <motion.div variants={rise} className="xp-next">
                <p>
                  <span>التالي</span>
                  <b>
                    [{pad(index + 2)}] {next.name}
                  </b>
                </p>
                <button ref={portal} type="button" className="xp-portal" onClick={() => go(index + 1)} aria-label={`انتقل إلى ${next.name}`}>
                  <Picture scene={next} />
                  <span className="xp-enter">ادخل</span>
                </button>
              </motion.div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* the portal card growing until it is the whole screen */}
      {flight && (
        <motion.div
          className="xp-flight"
          aria-hidden="true"
          initial={{ top: flight.top, left: flight.left, width: flight.width, height: flight.height, borderRadius: 56 }}
          animate={{ top: 0, left: 0, width: window.innerWidth, height: window.innerHeight, borderRadius: 0 }}
          transition={{ duration: 1.05, ease: EASE }}
          onAnimationComplete={() => {
            px.jump(0);
            py.jump(0);
            setFlown(true);
            setIndex(flight.to);
            setFlight(null);
          }}
        >
          <Picture scene={scenes[flight.to]} eager />
        </motion.div>
      )}

      <div className="xp-controls">
        <button type="button" className="xp-pause" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          {paused ? "تشغيل" : "إيقاف"}
        </button>
        <button type="button" aria-label="المشهد السابق" disabled={index === 0} onClick={() => go(index - 1)}>
          <ChevronUp size={20} aria-hidden="true" />
        </button>
        <button type="button" aria-label="المشهد التالي" disabled={index === LAST} onClick={() => go(index + 1)}>
          <ChevronDown size={20} aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence>{!ready && <Loader onDone={finishLoading} />}</AnimatePresence>
    </main>
  );
}
