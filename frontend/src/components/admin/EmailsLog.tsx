"use client";

import { useState } from "react";
import { useStaffData } from "@/hooks/useStaffData";
import { query, resendEmail, type EmailPage } from "@/lib/services/admin-service";
import { buildEmail } from "@/lib/email/templates";
import type { EmailRecord } from "@/types";
import { CopyMessage } from "./CopyMessage";
import { EmailPreview } from "./EmailPreview";
import { formatDateTime } from "./format";
import { LoadState, Pager } from "./LoadState";

const STATE_LABEL: Record<EmailRecord["state"], string> = {
  queued: "بانتظار الإرسال",
  sending: "جارٍ الإرسال",
  sent: "أُرسل",
  failed: "فشل الإرسال",
};

export function EmailsLog() {
  const [page, setPage] = useState(1);
  const { data, error, reload } = useStaffData<EmailPage>(`/admin/emails${query({ page })}`);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>سجل البريد</h1>
          <p className="muted-dark">رسالة لكل اعتماد أو رفض، تُرسل تلقائيًا إلى بريد المسجّل. «بانتظار الإرسال» تعني أن البريد غير مفعّل في الخادم؛ وعند الفشل يمكنك إعادة الإرسال.</p>
        </div>
      </div>

      <LoadState error={error} empty={!data} onRetry={reload} />

      {!data ? null : data.items.length === 0 ? (
        <div className="dash-card empty">
          <p>لا توجد رسائل بعد. تظهر هنا الرسائل بعد اعتماد أو رفض أول طلب.</p>
        </div>
      ) : (
        <ul className="mail-list">
          {data.items.map((e) => {
            const reg = e.registration;
            const open = openId === e.id;
            return (
              <li key={e.id} className="dash-card">
                <button type="button" className="mail-row" aria-expanded={open} onClick={() => setOpenId(open ? null : e.id)}>
                  <span className={`badge badge--${e.kind === "approved" ? "approved" : "rejected"}`}>
                    {e.kind === "approved" ? "اعتماد + QR" : "رفض"}
                  </span>
                  <strong>{reg.values.fullName}</strong>
                  <bdi dir="ltr">{reg.values.email}</bdi>
                  <span className="mail-subject">{buildEmail(reg, e.kind).subject}</span>
                  <small>
                    {STATE_LABEL[e.state]} · {formatDateTime(e.sentAt ?? e.queuedAt)}
                  </small>
                </button>
                {open && (
                  <div className="mail-open">
                    {e.state === "failed" && e.lastError && <p role="alert" dir="ltr">{e.lastError}</p>}
                    {(e.state === "failed" || e.state === "queued") && (
                      <button type="button" className="btn btn--ghost" onClick={() => void resendEmail(reg.id).catch(() => undefined)}>
                        إعادة الإرسال
                      </button>
                    )}
                    <CopyMessage registration={reg} kind={e.kind} />
                    <EmailPreview registration={reg} kind={e.kind} reason={reg.declineReason} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {data && <Pager page={data.page} pages={data.pages} onPage={setPage} />}
    </>
  );
}
