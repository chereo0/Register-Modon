"use client";

import { BadgeCheck, Ban, Clock, DoorClosed, DoorOpen, Loader2, ShieldQuestion, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { categories } from "@/config/categories";
import { EVENT } from "@/config/event";
import { useStaffData } from "@/hooks/useStaffData";
import { checkInRegistration, checkOutRegistration } from "@/lib/services/admin-service";
import type { Registration } from "@/types";
import { formatDateTime } from "@/components/admin/format";
import "./gate.css";

export type GateMode = "enter" | "exit";
type Verdict = "ok" | "used" | "pending" | "rejected" | "invalid";

function verdictOf(r: Registration | undefined, mode: GateMode): Verdict {
  if (!r) return "invalid";
  if (r.status === "pending") return "pending";
  if (r.status === "rejected") return "rejected";
  // at the exit: "ok" = inside and may be let out; "used" = already left or never came in
  if (mode === "exit") return r.checkedInAt && !r.checkedOutAt ? "ok" : "used";
  return r.checkedInAt ? "used" : "ok";
}

const EXIT_VIEW = {
  ok: { title: "مسموح بالخروج", hint: "الزائر داخل الفعالية. سجّل خروجه.", tone: "ok" },
  used: { title: "لا يمكن تسجيل الخروج", hint: "لم يُسجَّل دخول هذا الزائر، أو سبق تسجيل خروجه.", tone: "warn" },
} as const;

const VIEW: Record<Verdict, { title: string; hint: string; tone: string }> = {
  ok: { title: "مسموح بالدخول", hint: "التسجيل معتمد. تحقق من هوية الزائر ثم سجّل دخوله.", tone: "ok" },
  used: { title: "تم الدخول مسبقًا", hint: "هذا الرمز استُخدم من قبل. لا تسمح بالدخول إلا بعد مراجعة المشرف.", tone: "warn" },
  pending: { title: "غير مسموح بالدخول", hint: "التسجيل لم يُعتمد بعد (قيد المراجعة). وجّه الزائر إلى مكتب التنظيم.", tone: "no" },
  rejected: { title: "غير مسموح بالدخول", hint: "تم رفض هذا التسجيل. وجّه الزائر إلى مكتب التنظيم.", tone: "no" },
  invalid: { title: "رمز غير صالح", hint: "لم يتم العثور على هذا الرمز في قائمة التسجيل.", tone: "no" },
};

/**
 * What reception sees after scanning a visitor's QR.
 * One glance: a big green / amber / red verdict, then who the visitor is.
 * Only APPROVED, not-yet-entered registrations show "allowed".
 */
export function GateCard({ reference, mode = "enter" }: { reference: string; mode?: GateMode }) {
  const exit = mode === "exit";
  const id = reference.trim().toUpperCase();
  const { data: reg, error, loading, reload } = useStaffData<Registration>(`/gate/${encodeURIComponent(id)}`);
  const [busy, setBusy] = useState(false);
  const [justEntered, setJustEntered] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  if (loading) return <p className="gate-loading">جارٍ التحقق…</p>;
  // "not found" is a verdict; anything else (no connection, no permission) must not look like one
  if (error && error.status !== 404) {
    return (
      <div className="error error--block" role="alert">
        <p>{error.message}</p>
        <button type="button" className="btn btn--ghost" onClick={reload}>
          إعادة المحاولة
        </button>
      </div>
    );
  }

  const verdict = verdictOf(reg, mode);
  // right after letting someone in (or out), stay green although the record has already changed
  const shown = justEntered ? "ok" : verdict;
  const view = exit && (shown === "ok" || shown === "used") ? EXIT_VIEW[shown] : VIEW[shown];
  const Icon = { ok: BadgeCheck, used: TriangleAlert, pending: Clock, rejected: Ban, invalid: ShieldQuestion }[shown];
  const cat = reg ? categories[reg.category] : null;

  async function enter() {
    setBusy(true);
    setProblem(null);
    try {
      const res = await (exit ? checkOutRegistration : checkInRegistration)(id);
      if (res.result === "ok") setJustEntered(true);
      reload();
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "حدث خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`gate gate--${view.tone}`} aria-live="polite" data-verdict={verdict}>
      <header className="gate-verdict">
        <Icon size={56} aria-hidden="true" />
        <h1>{justEntered ? (exit ? "تم تسجيل الخروج" : "تم تسجيل الدخول") : view.title}</h1>
        <p>{justEntered ? (exit ? "تم تسجيل خروج الزائر بنجاح. شكرًا لحضوركم." : "تم تسجيل دخول الزائر بنجاح. أهلاً وسهلاً.") : view.hint}</p>
      </header>

      {reg && cat && (
        <div className="gate-body">
          <div className="gate-who">
            <strong>{reg.values.fullName}</strong>
            <span className="gate-pill">{cat.title.replace(/^تسجيل /, "")}</span>
          </div>

          <dl className="gate-details">
            <div><dt>الجهة</dt><dd>{reg.values.organization}</dd></div>
            <div><dt>المسمى الوظيفي</dt><dd>{reg.values.jobTitle}</dd></div>
            {reg.sessionLabel && <div><dt>الفترة</dt><dd>{reg.sessionLabel}</dd></div>}
            <div><dt>التاريخ</dt><dd>{EVENT.date}</dd></div>
            <div><dt>رقم المرجع</dt><dd dir="ltr">{reg.id}</dd></div>
            {reg.checkedInAt && <div className="gate-used"><dt>وقت الدخول</dt><dd>{formatDateTime(reg.checkedInAt)}</dd></div>}
            {reg.checkedOutAt && <div className="gate-used"><dt>وقت الخروج</dt><dd>{formatDateTime(reg.checkedOutAt)}</dd></div>}
          </dl>

          {problem && (
            <p role="alert" className="error error--block">
              {problem}
            </p>
          )}

          {verdict === "ok" && !justEntered && (
            <button type="button" className="gate-btn" onClick={enter} disabled={busy}>
              {busy ? <Loader2 size={22} className="spin" aria-hidden="true" /> : exit ? <DoorClosed size={22} aria-hidden="true" /> : <DoorOpen size={22} aria-hidden="true" />}
              {exit ? "تسجيل خروج الزائر" : "تسجيل دخول الزائر"}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
