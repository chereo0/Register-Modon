"use client";

import { useReducedMotion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { EVENT } from "@/config/event";
import { AnimatedBackground } from "@/components/animations/AnimatedBackground";
import { Reveal } from "@/components/animations/Reveal";
import { ScrollProgress } from "@/components/animations/ScrollProgress";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ScrollStory } from "@/components/registration/ScrollStory";
import { StageBackdrop } from "@/components/registration/StageArt";
import { Logo } from "@/components/ui/Logo";
import { RegistrationLinks } from "./RegistrationLinks";

const TITLE = "روابط التسجيل";
const INTRO = "لكل فئة رابط خاص تُرسله للزوار المعنيين بها.";

/**
 * Full page for the client team: the same scroll story as the registration pages,
 * then one card per category with "ابدأ التسجيل" and a copy-link button.
 */
export function ClientPage() {
  const reduce = useReducedMotion();

  return (
    <>
      <ScrollProgress />
      <Header logoHref="/" items={[{ label: "الروابط", href: "#links" }, { label: "متابعة الطلب", href: "/status" }]} />
      <main id="main">
        {reduce ? (
          // Static fallback for visitors who prefer reduced motion (no scroll animation).
          <section className="hero">
            <AnimatedBackground />
            <div className="container hero-inner">
              <div className="hero-logo">
                <Logo priority />
              </div>
              <p className="eyebrow">{EVENT.name} · {EVENT.edition}</p>
              <h1>{TITLE}</h1>
              <p className="lead">{INTRO}</p>
              <a href="#links" className="btn btn--primary btn--lg">
                اعرض الروابط <ArrowDown size={20} aria-hidden="true" />
              </a>
            </div>
          </section>
        ) : (
          <ScrollStory title={TITLE} intro={INTRO} targetHref="#links" ctaLabel="اعرض الروابط" />
        )}

        <section id="links" className="cl-page cl-section">
          <StageBackdrop className="cl-stage" />
          <div className="cl-main">
            <Reveal>
              <RegistrationLinks />
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
