"use client";

import { Download, Search, UserCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { categories, categoryList } from "@/config/categories";
import { useStaffData } from "@/hooks/useStaffData";
import { recordAttendanceExport } from "@/lib/services/admin-service";
import { downloadXlsx } from "@/lib/utils/xlsx";
import type { CategoryId, Registration } from "@/types";
import { Avatar } from "./Avatar";
import { formatDateTime } from "./format";
import { LoadState } from "./LoadState";

type Filter = CategoryId | "all";
type Attendee = Registration & { checkedInAt: string };

const categoryName = (id: CategoryId) => categories[id].title.replace(/^تسجيل /, "");

function exportToExcel(rows: Attendee[]) {
  const today = new Date();
  const stamp = [today.getFullYear(), today.getMonth() + 1, today.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  downloadXlsx(`attendance-${stamp}.xlsx`, {
    name: "من تم حضورهم",
    columns: [
      { header: "م", width: 6 },
      { header: "الاسم", width: 28 },
      { header: "الفئة", width: 14 },
      { header: "الجهة / الشركة", width: 30 },
      { header: "المسمى الوظيفي", width: 22 },
      { header: "البريد الإلكتروني", width: 30 },
      { header: "رقم الجوال", width: 18 },
      { header: "رقم المرجع", width: 22 },
      { header: "وقت الحضور", width: 20 },
      { header: "وقت الخروج", width: 20 },
    ],
    rows: rows.map((r, i) => [
      String(i + 1),
      r.values.fullName,
      categoryName(r.category),
      r.values.organization,
      r.values.jobTitle,
      r.values.email,
      r.values.mobile,
      r.id,
      new Date(r.checkedInAt),
      r.checkedOutAt ? new Date(r.checkedOutAt) : "",
    ]),
  });
}

/** Everyone whom reception has checked in at the gate, with the time of entry, exportable to Excel. */
export function AttendanceView() {
  const { data, error, reload } = useStaffData<{ items: Attendee[] }>("/admin/attendance");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const attendees = useMemo(() => data?.items ?? [], [data]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return attendees
      .filter((r) => filter === "all" || r.category === filter)
      .filter((r) => !q || [r.values.fullName, r.values.email, r.values.organization, r.id].some((v) => v?.toLowerCase().includes(q)));
  }, [attendees, filter, query]);

  const countOf = (f: Filter) => (f === "all" ? attendees.length : attendees.filter((r) => r.category === f).length);
  const tabs: { id: Filter; label: string }[] = [{ id: "all", label: "الكل" }, ...categoryList.map((c) => ({ id: c.id, label: categoryName(c.id) }))];
  const filtered = rows.length !== attendees.length;

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>من تم حضورهم</h1>
          <p className="muted-dark">كل من سُجّل دخوله عند البوابة مع وقت الحضور ووقت الخروج. تتحدث القائمة تلقائيًا.</p>
        </div>
        <div className="dash-actions">
          <button type="button" className="btn btn--approve" disabled={rows.length === 0} onClick={() => {
            exportToExcel(rows);
            void recordAttendanceExport().catch(() => {});
          }}>
            <Download size={18} aria-hidden="true" /> تنزيل Excel ({rows.length}
            {filtered ? " حسب التصفية" : ""})
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="تصفية الفئة">
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={filter === t.id} className="chip" onClick={() => setFilter(t.id)}>
              {t.label} <span className="chip-count">{countOf(t.id)}</span>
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
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <LoadState error={error} empty={!data} onRetry={reload} />

      {!data ? null : rows.length === 0 ? (
        <div className="dash-card empty">
          <UserCheck size={34} aria-hidden="true" />
          <p>{attendees.length === 0 ? "لم يُسجَّل حضور أي زائر بعد." : "لا توجد نتائج مطابقة."}</p>
          {attendees.length === 0 && <p className="muted-dark">يظهر الزائر هنا بعد الضغط على «تسجيل دخول الزائر» في بوابة الدخول.</p>}
        </div>
      ) : (
        <div className="table-wrap" data-lenis-prevent>
          <table className="table">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>الفئة</th>
                <th>الجهة</th>
                <th>المسمى الوظيفي</th>
                <th>رقم الجوال</th>
                <th>رقم المرجع</th>
                <th>وقت الحضور</th>
                <th>وقت الخروج</th>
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
                  <td data-label="الفئة">{categoryName(r.category)}</td>
                  <td data-label="الجهة">{r.values.organization}</td>
                  <td data-label="المسمى">{r.values.jobTitle}</td>
                  <td data-label="الجوال"><bdi dir="ltr">{r.values.mobile}</bdi></td>
                  <td data-label="المرجع"><bdi dir="ltr" className="mono">{r.id}</bdi></td>
                  <td data-label="وقت الحضور"><strong>{formatDateTime(r.checkedInAt)}</strong></td>
                  <td data-label="وقت الخروج">{r.checkedOutAt ? <strong>{formatDateTime(r.checkedOutAt)}</strong> : <span className="muted-dark">داخل الفعالية</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
