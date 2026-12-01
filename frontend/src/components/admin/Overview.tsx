"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, FileText, XCircle } from "lucide-react";
import { categoryList } from "@/config/categories";
import { useStaffData } from "@/hooks/useStaffData";
import type { Stats } from "@/lib/services/admin-service";
import type { CategoryId } from "@/types";
import { Icon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/registration/RegistrationSummary";
import { Avatar } from "./Avatar";
import { formatDateTime } from "./format";
import { LoadState } from "./LoadState";

/** Category colours come from the brand palette. */
const CAT_COLOR: Record<CategoryId, string> = {
  guests: "var(--brand-teal)",
  nominees: "var(--brand-purple)",
  media: "var(--brand-lavender)",
};

export function Overview() {
  const { data, error, reload } = useStaffData<Stats>("/admin/stats");
  const pending = data?.recentPending ?? [];

  const stats = [
    { label: "إجمالي الطلبات", value: data?.total, tone: "navy", icon: FileText },
    { label: "قيد المراجعة", value: data?.pending, tone: "amber", icon: Clock },
    { label: "معتمد", value: data?.approved, tone: "green", icon: CheckCircle2 },
    { label: "مرفوض", value: data?.rejected, tone: "red", icon: XCircle },
  ];

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>نظرة عامة</h1>
          <p className="muted-dark">متابعة طلبات التسجيل في جائزة مدن للتميز الصناعي.</p>
        </div>
      </div>

      <LoadState error={error} empty={!data} onRetry={reload} />

      <section className="stat-grid" aria-label="ملخص">
        {stats.map((s) => (
          <div key={s.label} className={`stat stat--${s.tone}`}>
            <span className="stat-ico">
              <s.icon size={22} aria-hidden="true" />
            </span>
            <div>
              <p>{s.label}</p>
              <strong>{s.value ?? "—"}</strong>
            </div>
          </div>
        ))}
      </section>

      <div className="dash-cols">
        <section className="dash-card" aria-labelledby="by-cat">
          <h2 id="by-cat">حسب الفئة</h2>
          <ul className="cat-list">
            {categoryList.map((c) => {
              const mine = data?.byCategory[c.id];
              const waiting = mine?.pending ?? 0;
              const pct = data?.total && mine ? Math.round((mine.total / data.total) * 100) : 0;
              return (
                <li key={c.id}>
                  <Link href={`/admin/${c.id}`} className="cat-row">
                    <span className="cat-ico">
                      <Icon name={c.icon} size={20} />
                    </span>
                    <span className="cat-name">{c.title.replace(/^تسجيل /, "")}</span>
                    <span className="cat-num">
                      {mine?.total ?? 0}
                      {waiting > 0 && <em> · {waiting} بانتظار المراجعة</em>}
                    </span>
                    <span className="bar" aria-hidden="true">
                      <span style={{ width: `${pct}%`, background: CAT_COLOR[c.id] }} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="dash-card" aria-labelledby="needs">
          <div className="card-head">
            <h2 id="needs">بانتظار المراجعة</h2>
            <Link href="/admin/registrations" className="link-more">
              عرض الكل <ArrowLeft size={16} aria-hidden="true" />
            </Link>
          </div>
          {pending.length === 0 ? (
            <p className="muted-dark">{data ? "لا توجد طلبات بانتظار المراجعة." : "…"}</p>
          ) : (
            <ul className="queue">
              {pending.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/${r.category}`}>
                    <Avatar name={r.values.fullName} />
                    <strong>{r.values.fullName}</strong>
                    <span>{r.values.organization}</span>
                    <small>{formatDateTime(r.submittedAt)}</small>
                    <StatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
