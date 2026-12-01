"use client";

import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { categories } from "@/config/categories";
import { EVENT } from "@/config/event";
import { CATEGORY_EN } from "@/config/i18n-pages";
import { usePage } from "@/lib/lang";
import { LangSwitch } from "@/components/ui/LangSwitch";
import { securityNoteFor } from "@/config/features";
import type { CategoryId } from "@/types";
import { AnimatedBackground } from "@/components/animations/AnimatedBackground";
import { Reveal } from "@/components/animations/Reveal";
import { ScrollProgress } from "@/components/animations/ScrollProgress";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Icon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { RegistrationDesk } from "./RegistrationDesk";
import { ScrollStory } from "./ScrollStory";

/** The full registration page of one category (/register/<category>/form); its main page is public/register-<category>.html. */
export function CategoryPage({ categoryId }: { categoryId: CategoryId }) {
  const [p, lang] = usePage();
  const en = lang === "en";
  const category = categories[categoryId];
  // the category's own texts, in the visitor's language
  const c = en ? CATEGORY_EN[categoryId] : { title: category.title, heroTitle: category.heroTitle, intro: category.intro, description: category.description };
  const reduce = useReducedMotion();

  return (
    <>
      <ScrollProgress />
      <Header
        logoHref={category.route}
        action={<LangSwitch inline />}
        items={[
          { label: p.navAbout, href: "#about" },
          { label: p.navRegister, href: "#register" },
          { label: p.statusTitle, href: `/status/${categoryId}` },
        ]}
      />
      <main id="main">
        {reduce ? (
          // static opening for visitors who prefer reduced motion
          <section className="hero">
            <AnimatedBackground />
            <div className="container hero-inner">
              <div className="hero-logo">
                <Logo priority />
              </div>
              <p className="eyebrow">
                {en ? EVENT.nameEn : EVENT.name} · {en ? EVENT.editionEn : EVENT.edition}
              </p>
              <h1>{c.heroTitle}</h1>
              <p className="lead">
                {c.intro} {c.description}
              </p>
              <a href="#register" className="btn btn--primary btn--lg">
                {p.startReg} <ArrowDown size={20} aria-hidden="true" />
              </a>
            </div>
          </section>
        ) : (
          <ScrollStory
            title={c.heroTitle}
            intro={c.intro}
            description={c.description}
            targetHref="#register"
            ctaLabel={p.startReg}
          />
        )}

        <section id="about" className="section" aria-labelledby="info-title">
          <div className="container">
            <Reveal>
              <h2 id="info-title" className="section-title">{p.aboutTitle}</h2>
            </Reveal>
            <div className="grid grid--3">
              <Reveal delay={0}>
                <article className="card">
                  <Icon name="calendar" size={26} />
                  <h3>{p.cDate}</h3>
                  <p>{en ? EVENT.dateEn : EVENT.date}</p>
                </article>
              </Reveal>
              <Reveal delay={0.1}>
                <article className="card">
                  <Icon name="map-pin" size={26} />
                  <h3>{p.cPlace}</h3>
                  <p>{en ? EVENT.venueEn : EVENT.venue}</p>
                </article>
              </Reveal>
              <Reveal delay={0.2}>
                <article className="card">
                  <Icon name="award" size={26} />
                  <h3>{p.cOrganizer}</h3>
                  <p>{en ? EVENT.organizerEn : EVENT.organizer}</p>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="register" className="section register" aria-labelledby="reg-title">
          <div className="container container--narrow">
            <Reveal>
              <h2 id="reg-title" className="section-title">{c.title}</h2>
              <p className="section-sub">{p.completeSteps} {en ? p.reviewNote : securityNoteFor(category)}</p>
            </Reveal>
            {/* no fade-in here: the form is why the visitor came, so it shows at once */}
            <div className="panel panel--mascot">
              <RegistrationDesk categoryId={categoryId} hideSwitch />
            </div>
            <p className="register-links">
              <a href={category.route}>{p.backToAward}</a> ·
              {p.alreadyRegistered} <Link href={`/status/${categoryId}`}>{p.statusTitle}</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
