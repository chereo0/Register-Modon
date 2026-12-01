"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Info, RotateCcw, Search } from "lucide-react";
import { categories } from "@/config/categories";
import { CATEGORY_EN } from "@/config/i18n-pages";
import { usePage } from "@/lib/lang";
import type { Registration } from "@/types";
import { RegistrationSummary } from "./RegistrationSummary";

export function SuccessView({ registration, onReset }: { registration: Registration; onReset: () => void }) {
  const reduce = useReducedMotion();
  const category = categories[registration.category];
  const [p, lang] = usePage();

  return (
    <motion.div
      className="success"
      initial={reduce ? false : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="success-head">
        <svg className="check" viewBox="0 0 52 52" aria-hidden="true">
          <motion.circle
            cx="26"
            cy="26"
            r="24"
            fill="none"
            strokeWidth="3"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6 }}
          />
          <motion.path
            d="M14 27l8 8 16-17"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: 0.5 }}
          />
        </svg>
        <h2 tabIndex={-1} id="success-title" data-step-title>
          {p.successTitle}
        </h2>
        <p>{p.successText}</p>
      </div>

      <RegistrationSummary registration={registration} />

      <p className="next-step">
        <strong>{p.nextStep}</strong> {lang === "en" ? CATEGORY_EN[registration.category].success : category.successNote}
      </p>

      <p className="mock-note" role="note">
        <Info size={16} aria-hidden="true" /> {p.savedNote}
      </p>

      <div className="success-actions">
        <Link href={`/status/${registration.category}?ref=${encodeURIComponent(registration.id)}`} className="btn btn--primary">
          <Search size={18} aria-hidden="true" /> {p.track}
        </Link>
        <button type="button" className="btn btn--ghost" onClick={onReset}>
          <RotateCcw size={18} aria-hidden="true" /> {p.another}
        </button>
      </div>
    </motion.div>
  );
}
