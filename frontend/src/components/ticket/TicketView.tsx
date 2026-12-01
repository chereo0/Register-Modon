"use client";

import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, Clock, Info, MapPin, Printer, ShieldCheck, Ticket } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { categories } from "@/config/categories";
import { EVENT } from "@/config/event";
import { findRegistration } from "@/lib/services/registration-service";
import type { Registration } from "@/types";
import { RegistrationQR } from "@/components/registration/RegistrationQR";
import { LangSwitch } from "@/components/ui/LangSwitch";
import { Logo } from "@/components/ui/Logo";
import { CATEGORY_EN } from "@/config/i18n-pages";
import { usePage } from "@/lib/lang";

type Lookup =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "done"; registration: Registration | null };

/** The registration for this reference, from the backend. */
function useTicket(id: string): [Lookup, () => void] {
  const [remote, setRemote] = useState<{ key: string; result: Lookup } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const key = `${id}#${attempt}`;

  useEffect(() => {
    let cancelled = false;
    findRegistration(id).then(
      (registration) => !cancelled && setRemote({ key, result: { state: "done", registration } }),
      (e: Error) => !cancelled && setRemote({ key, result: { state: "error", message: e.message } }),
    );
    return () => {
      cancelled = true;
    };
  }, [id, key]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return [remote?.key === key ? remote.result : { state: "loading" }, retry];
}

/**
 * The page the email's "عرض بطاقة الدخول" button opens.
 * Shows the visitor's name and a success message with the QR — but only when the
 * registration is APPROVED. Pending / declined / unknown references never get a QR.
 */
export function TicketView({ reference }: { reference: string }) {
  const id = decodeURIComponent(reference).trim().toUpperCase();
  const [lookup, retry] = useTicket(id);
  const [p] = usePage();

  if (lookup.state === "loading") return <Shell><p className="tk-note">{p.tLoading}</p></Shell>;
  if (lookup.state === "error") return <Shell><Failed message={lookup.message} onRetry={retry} /></Shell>;
  const { registration } = lookup;
  if (!registration) return <Shell><NotFound /></Shell>;
  if (registration.status === "pending") return <Shell><Pending registration={registration} /></Shell>;
  if (registration.status === "rejected") return <Shell><Rejected registration={registration} /></Shell>;
  return (
    <Shell>
      <Approved registration={registration} />
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="tk-page" id="main">
      <LangSwitch />
      <div className="tk-bg" aria-hidden="true" />
      <div className="tk-wrap">{children}</div>
    </main>
  );
}

function Approved({ registration }: { registration: Registration }) {
  const reduce = useReducedMotion();
  const [p, lang] = usePage();
  const en = lang === "en";
  const cat = categories[registration.category];
  const catName = en ? CATEGORY_EN[registration.category].name : cat.title.replace(/^تسجيل /, "");
  const name = registration.values.fullName;
  const evening = EVENT.sessions[1];

  return (
    <motion.article
      className="tk"
      initial={reduce ? false : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      aria-label={p.tCard}
    >
      <header className="tk-head">
        <Logo className="tk-logo" priority />
        <svg className="tk-check" viewBox="0 0 52 52" aria-hidden="true">
          <motion.circle cx="26" cy="26" r="24" fill="none" strokeWidth="3" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.25 }} />
          <motion.path d="M14 27l8 8 16-17" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.85 }} />
        </svg>
        <h1>{p.tDone}</h1>
        <p className="tk-hello">
          {p.tHello} <strong>{name}</strong>
        </p>
        <p className="tk-sub">{p.tWelcome} {en ? EVENT.nameEn : EVENT.name} — {en ? EVENT.editionEn : EVENT.edition}</p>
      </header>

      <div className="tk-tear" aria-hidden="true" />

      <div className="tk-body">
        <div className="tk-qr">
          <RegistrationQR value={registration.id} />
          <p dir="ltr" className="tk-ref">{registration.id}</p>
        </div>

        <dl className="tk-details">
          <div><dt>{p.tName}</dt><dd>{name}</dd></div>
          <div><dt>{p.tCategory}</dt><dd><span className="tk-pill">{catName}</span></dd></div>
          {registration.sessionLabel && <div><dt>{p.tSession}</dt><dd>{registration.sessionLabel}</dd></div>}
          <div><dt><CalendarDays size={16} aria-hidden="true" /> {p.tDate}</dt><dd>{en ? EVENT.dateEn : EVENT.date}</dd></div>
          <div><dt><MapPin size={16} aria-hidden="true" /> {p.tPlace}</dt><dd>{en ? EVENT.venueEn : EVENT.venue}</dd></div>
          {!registration.sessionLabel && (
            <div><dt><Clock size={16} aria-hidden="true" /> {p.tTime}</dt><dd>{en ? evening.timeEn : evening.time}</dd></div>
          )}
        </dl>

        <ul className="tk-tips">
          {p.tips[registration.category].map((t) => (
            <li key={t}><ShieldCheck size={16} aria-hidden="true" /> {t}</li>
          ))}
          <li><ShieldCheck size={16} aria-hidden="true" /> {p.tPrivate}</li>
        </ul>

        <button type="button" className="btn btn--ghost no-print" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" /> {p.tPrint}
        </button>
      </div>
    </motion.article>
  );
}

function Pending({ registration }: { registration: Registration }) {
  const [p] = usePage();
  return (
    <section className="tk tk--state" aria-live="polite">
      <Ticket size={40} aria-hidden="true" />
      <h1>{p.tPendingTitle}</h1>
      <p>{p.tHello} <strong>{registration.values.fullName}</strong>، {p.tPendingText}</p>
      <p dir="ltr" className="tk-ref">{registration.id}</p>
    </section>
  );
}

function Rejected({ registration }: { registration: Registration }) {
  const [p] = usePage();
  return (
    <section className="tk tk--state" aria-live="polite">
      <Info size={40} aria-hidden="true" />
      <h1>{p.tRejectedTitle}</h1>
      <p>{registration.values.fullName}، {p.tSorry}</p>
      {registration.declineReason && <p className="tk-reason">{p.reason} {registration.declineReason}</p>}
      <p>{p.tAsk}</p>
    </section>
  );
}

function Failed({ message, onRetry }: { message: string; onRetry: () => void }) {
  const [p] = usePage();
  return (
    <section className="tk tk--state" role="alert">
      <Info size={40} aria-hidden="true" />
      <h1>{p.tFailedTitle}</h1>
      <p>{message}</p>
      <button type="button" className="btn btn--primary" onClick={onRetry}>
        {p.tRetry}
      </button>
    </section>
  );
}

function NotFound() {
  const [p] = usePage();
  return (
    <section className="tk tk--state" aria-live="polite">
      <Info size={40} aria-hidden="true" />
      <h1>{p.tNotFoundTitle}</h1>
      <p>{p.tNotFoundText}</p>
    </section>
  );
}
