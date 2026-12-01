"use client";

import { AnimatePresence } from "motion/react";
import { CheckCircle2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { categories } from "@/config/categories";
import { useStaffData } from "@/hooks/useStaffData";
import { query as toQuery, type RegistrationPage } from "@/lib/services/admin-service";
import type { CategoryId, Registration, RegistrationStatus } from "@/types";
import { StatusBadge } from "@/components/registration/RegistrationSummary";
import { Avatar } from "./Avatar";
import { formatDateTime } from "./format";
import { LoadState, Pager } from "./LoadState";
import { RegistrationDrawer } from "./RegistrationDrawer";

type Filter = RegistrationStatus | "all";
const TABS: { id: Filter; label: string }[] = [
  { id: "pending", label: "قيد المراجعة" },
  { id: "approved", label: "معتمد" },
  { id: "rejected", label: "مرفوض" },
  { id: "all", label: "الكل" },
];

export function RegistrationsView({ category }: { category?: CategoryId }) {
  const [filter, setFilter] = useState<Filter>("pending");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Registration | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // wait until typing pauses before asking the server
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, error, loading, reload } = useStaffData<RegistrationPage>(
    `/admin/registrations${toQuery({ category, status: filter === "all" ? undefined : filter, q: search, page })}`,
  );
  const rows = data?.items ?? [];
  // show the latest copy of the open request when the list refreshes
  const open = selected && (rows.find((r) => r.id === selected.id) ?? selected);
  const title = category ? categories[category].title.replace(/^تسجيل /, "") : "كل الطلبات";

  function done(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  }

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>{title}</h1>
          <p className="muted-dark">راجع بيانات التحقق ثم اعتمد الطلب أو ارفضه. بعد كل قرار انسخ الرسالة وأرسلها لمقدّم الطلب.</p>
        </div>
      </div>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="تصفية الحالة">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={filter === t.id}
              className="chip"
              onClick={() => {
                setFilter(t.id);
                setPage(1);
              }}
            >
              {t.label} <span className="chip-count">{data?.counts[t.id] ?? "…"}</span>
            </button>
          ))}
        </div>
        <div className="search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            className="input"
            placeholder="بحث بالاسم أو البريد أو الجهة أو المرجع"
            aria-label="بحث"
            value={query}
            maxLength={80}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <LoadState error={error} empty={!data} onRetry={reload} />

      {!data ? null : rows.length === 0 ? (
        <div className="dash-card empty">
          <p>لا توجد طلبات مطابقة.</p>
        </div>
      ) : (
        <div className="table-wrap" data-lenis-prevent aria-busy={loading}>
          <table className="table">
            <thead>
              <tr>
                <th>الاسم</th>
                {!category && <th>الفئة</th>}
                <th>الجهة</th>
                <th>وقت التقديم</th>
                <th>الحالة</th>
                <th><span className="sr-only">إجراء</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td data-label="الاسم">
                    <div className="person">
                      <Avatar name={r.values.fullName} />
                      <div>
                        <strong>{r.values.fullName}</strong>
                        <small dir="ltr">{r.values.email}</small>
                      </div>
                    </div>
                  </td>
                  {!category && <td data-label="الفئة">{categories[r.category].title.replace(/^تسجيل /, "")}</td>}
                  <td data-label="الجهة">{r.values.organization}</td>
                  <td data-label="التقديم">{formatDateTime(r.submittedAt)}</td>
                  <td data-label="الحالة"><StatusBadge status={r.status} /></td>
                  <td className="row-action">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSelected(r)}>
                      {r.status === "pending" ? "مراجعة" : "عرض"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pager page={data.page} pages={data.pages} onPage={setPage} />}

      <AnimatePresence>
        {open && (
          <RegistrationDrawer
            key={open.id}
            registration={open}
            onClose={() => setSelected(null)}
            onUpdated={setSelected}
            onDone={done}
          />
        )}
      </AnimatePresence>

      {toast && (
        <p className="toast" role="status">
          <CheckCircle2 size={18} aria-hidden="true" /> {toast}
        </p>
      )}
    </>
  );
}
