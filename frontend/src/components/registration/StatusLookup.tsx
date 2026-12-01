"use client";

import { Check, Clock, Loader2, RefreshCw, Search, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { extractReference } from "@/lib/qr/payload";
import { findReply } from "@/lib/services/registration-service";
import type { CategoryId, Registration } from "@/types";
import { RegistrationSummary } from "./RegistrationSummary";

import { usePage } from "@/lib/lang";

const formatDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }).format(new Date(iso));

/** Where the request is: received, under review, then the decision. */
function Progress({ registration }: { registration: Registration }) {
  const [p] = usePage();
  const { status } = registration;
  const decided = status !== "pending";
  const steps = [
    { state: "done", icon: <Check size={18} />, title: p.received, text: formatDate(registration.submittedAt, p.locale) },
    {
      state: decided ? "done" : "now",
      icon: decided ? <Check size={18} /> : <Clock size={18} />,
      title: p.review,
      text: decided ? p.reviewDone : p.reviewNow,
    },
    {
      state: status === "approved" ? "done" : status === "rejected" ? "bad" : "wait",
      icon: status === "rejected" ? <X size={18} /> : <Check size={18} />,
      title: status === "approved" ? p.approvedTitle : status === "rejected" ? p.rejectedTitle : p.resultTitle,
      text:
        status === "approved"
          ? p.ticketReady
          : status === "rejected"
            ? registration.declineReason || p.askTeam
            : p.afterReview,
    },
  ];

  return (
    <ol className="st-progress" aria-label={p.stepsAria}>
      {steps.map((s) => (
        <li key={s.title} data-state={s.state} aria-current={s.state === "now" ? "step" : undefined}>
          <span aria-hidden="true">{s.icon}</span>
          <strong>{s.title}</strong>
          <small>{s.text}</small>
        </li>
      ))}
    </ol>
  );
}

export function StatusLookup({ categoryId }: { categoryId: CategoryId }) {
  const reduce = useReducedMotion();
  const [p] = usePage();
  const [ref, setRef] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Registration | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  async function lookup(value: string) {
    // accepts the reference itself or a pasted link that contains it
    const id = extractReference(value) ?? value.trim();
    if (!id) return;
    setRef(id);
    setLoading(true);
    setProblem(null);
    try {
      // only this category's own requests: a code from another category is "not found" here
      const found = await findReply(categoryId, id);
      setResult(found);
      if (!found) setProblem(p.notFoundHere);
    } catch (e) {
      setResult(null);
      setProblem(e instanceof Error ? e.message : p.unexpected);
    } finally {
      setLoading(false);
    }
  }

  // Prefill from ?ref= (set by the success screen). Read on the client to keep the page static.
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("ref");
    if (initial) {
      void Promise.resolve().then(() => lookup(initial));
    }
  }, []);

  return (
    <div className="status">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(ref);
        }}
        className="st-search"
      >
        <label htmlFor="ref-input">{p.refLabel}</label>
        <div>
          <input
            id="ref-input"
            className="input"
            dir="ltr"
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            placeholder="AB12"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="btn btn--primary" disabled={loading || !ref.trim()}>
            {loading ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <Search size={18} aria-hidden="true" />} {p.search}
          </button>
        </div>
        <p className="hint">{p.refHint}</p>
      </form>

      {problem && (
        <p role="alert" className="error error--block">
          {problem}
        </p>
      )}

      {result && (
        <motion.div
          key={result.id}
          className="st-result"
          aria-live="polite"
          initial={reduce ? false : { opacity: 0, y: 40, rotateX: -18 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <Progress registration={result} />
          <RegistrationSummary registration={result} />
          {result.status === "pending" && (
            <button type="button" className="btn btn--ghost st-refresh" disabled={loading} onClick={() => lookup(result.id)}>
              <RefreshCw size={17} className={loading ? "spin" : undefined} aria-hidden="true" /> {p.refresh}
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
}
