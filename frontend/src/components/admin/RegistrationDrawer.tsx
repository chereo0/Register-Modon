"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Loader2, Mail, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { categories } from "@/config/categories";
import {
  approveRegistration,
  DECLINE_REASONS,
  declineRegistration,
  resendEmail,
} from "@/lib/services/admin-service";
import type { Registration } from "@/types";
import { StatusBadge } from "@/components/registration/RegistrationSummary";
import { CopyMessage } from "./CopyMessage";
import { EmailPreview } from "./EmailPreview";
import { formatDateTime } from "./format";

type Mode = "view" | "approve" | "decline";
const OTHER = "__other";

/** Fields staff must check against the official lists, per category. */
const VERIFY: Record<string, string[]> = {
  guests: ["invitationCode", "invitedBy", "guestType"],
  nominees: ["nominationRef", "facilityName", "nominationCategory", "session"],
  media: ["pressCardNumber", "mediaOrganization", "mediaRole", "equipment"],
};

export function RegistrationDrawer({
  registration,
  onClose,
  onUpdated,
  onDone,
}: {
  registration: Registration;
  onClose: () => void;
  onUpdated: (registration: Registration) => void;
  onDone: (message: string) => void;
}) {
  const reduce = useReducedMotion();
  const cat = categories[registration.category];
  const [mode, setMode] = useState<Mode>("view");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [reasonChoice, setReasonChoice] = useState<string>(DECLINE_REASONS[registration.category][0]);
  const [customReason, setCustomReason] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  const reason = reasonChoice === OTHER ? customReason.trim() : reasonChoice;
  const verify = new Set(VERIFY[registration.category] ?? []);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function run(fn: () => Promise<Registration>, message: string) {
    setBusy(true);
    setProblem(null);
    try {
      onUpdated(await fn());
      onDone(message);
      setMode("view");
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "حدث خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <motion.button
        type="button"
        className="drawer-scrim"
        aria-label="إغلاق"
        onClick={onClose}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`طلب ${registration.values.fullName}`}
        initial={reduce ? false : { x: "-110%" }}
        animate={{ x: 0 }}
        exit={{ x: "-110%" }}
        transition={{ type: "tween", duration: 0.28 }}
      >
        <header className="drawer-head">
          <div>
            <h2>{registration.values.fullName}</h2>
            <p dir="ltr" className="ref small">{registration.id}</p>
          </div>
          <StatusBadge status={registration.status} />
          <button ref={closeRef} type="button" className="icon-btn" aria-label="إغلاق" onClick={onClose}>
            <X size={20} />
          </button>
        </header>

        <div className="drawer-body" data-lenis-prevent>
          {problem && (
            <p role="alert" className="error error--block">
              {problem}
            </p>
          )}

          {mode === "view" && (
            <>
              <dl className="detail">
                <div><dt>الفئة</dt><dd>{cat.title.replace(/^تسجيل /, "")}</dd></div>
                <div><dt>وقت التقديم</dt><dd>{formatDateTime(registration.submittedAt)}</dd></div>
                {registration.decidedAt && <div><dt>وقت القرار</dt><dd>{formatDateTime(registration.decidedAt)}</dd></div>}
                {registration.checkedInAt && <div><dt>وقت الدخول</dt><dd>{formatDateTime(registration.checkedInAt)}</dd></div>}
                {registration.declineReason && <div className="warn"><dt>سبب الرفض</dt><dd>{registration.declineReason}</dd></div>}
                {cat.fields.map((f) => {
                  const raw = registration.values[f.name];
                  if (!raw) return null;
                  const shown = f.options?.find((o) => o.value === raw)?.label ?? raw;
                  return (
                    <div key={f.name} className={verify.has(f.name) ? "verify" : undefined}>
                      <dt>{f.label}{verify.has(f.name) && <em> · تحقق</em>}</dt>
                      <dd dir={f.type === "email" || f.type === "tel" ? "ltr" : undefined}>{shown}</dd>
                    </div>
                  );
                })}
              </dl>
            </>
          )}

          {mode === "approve" && (
            <>
              <p className="drawer-step">سيتم اعتماد الطلب. بعدها انسخ هذه الرسالة وأرسلها لمقدّم الطلب:</p>
              <EmailPreview registration={registration} kind="approved" />
            </>
          )}

          {mode === "decline" && (
            <>
              <div className="field">
                <label htmlFor="decline-reason">سبب الرفض (يظهر لمقدّم الطلب)</label>
                <select
                  id="decline-reason"
                  className="input"
                  value={reasonChoice}
                  onChange={(e) => setReasonChoice(e.target.value)}
                >
                  {DECLINE_REASONS[registration.category].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                  <option value={OTHER}>سبب آخر…</option>
                </select>
              </div>
              {reasonChoice === OTHER && (
                <div className="field">
                  <label htmlFor="decline-custom">اكتب السبب</label>
                  <textarea
                    id="decline-custom"
                    className="input"
                    rows={3}
                    maxLength={200}
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                  />
                </div>
              )}
              <p className="drawer-step">بعد الرفض انسخ هذه الرسالة وأرسلها لمقدّم الطلب:</p>
              <EmailPreview registration={registration} kind="declined" reason={reason} />
            </>
          )}
        </div>

        <footer className="drawer-foot">
          {mode === "view" && registration.status === "pending" && (
            <>
              <button type="button" className="btn btn--approve" onClick={() => setMode("approve")}>
                <Check size={18} aria-hidden="true" /> اعتماد
              </button>
              <button type="button" className="btn btn--decline" onClick={() => setMode("decline")}>
                <X size={18} aria-hidden="true" /> رفض
              </button>
            </>
          )}
          {mode === "view" && registration.status === "rejected" && (
            <>
              <button type="button" className="btn btn--approve" onClick={() => setMode("approve")}>
                <Check size={18} aria-hidden="true" /> اعتماد بعد المراجعة
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                disabled={busy}
                onClick={() => run(() => resendEmail(registration.id), "أُضيف بريد الرفض إلى قائمة الإرسال")}
              >
                <Mail size={18} aria-hidden="true" /> إعادة إرسال البريد
              </button>
            </>
          )}
          {mode === "view" && registration.status === "approved" && (
            <button
              type="button"
              className="btn btn--ghost"
              disabled={busy}
              onClick={() => run(() => resendEmail(registration.id), "أُضيف بريد الاعتماد إلى قائمة الإرسال")}
            >
              {busy ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <Mail size={18} aria-hidden="true" />} إعادة إرسال البريد
            </button>
          )}

          {mode === "view" && registration.status !== "pending" && (
            <CopyMessage registration={registration} kind={registration.status === "approved" ? "approved" : "declined"} />
          )}

          {mode === "approve" && (
            <>
              <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => setMode("view")}>
                <ArrowRight size={18} aria-hidden="true" /> رجوع
              </button>
              <button
                type="button"
                className="btn btn--approve"
                disabled={busy}
                onClick={() => run(() => approveRegistration(registration.id), "تم اعتماد الطلب. انسخ الرسالة وأرسلها")}
              >
                {busy ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />} تأكيد الاعتماد
              </button>
            </>
          )}

          {mode === "decline" && (
            <>
              <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => setMode("view")}>
                <ArrowRight size={18} aria-hidden="true" /> رجوع
              </button>
              <button
                type="button"
                className="btn btn--decline"
                disabled={busy || reason.length < 3}
                onClick={() => run(() => declineRegistration(registration.id, reason), "تم رفض الطلب. انسخ الرسالة وأرسلها")}
              >
                {busy ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />} تأكيد الرفض
              </button>
            </>
          )}
        </footer>
      </motion.aside>
    </>
  );
}
