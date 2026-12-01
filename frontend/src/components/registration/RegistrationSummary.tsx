"use client";

import { EVENT } from "@/config/event";
import { CATEGORY_EN } from "@/config/i18n-pages";
import { usePage } from "@/lib/lang";
import { categories } from "@/config/categories";
import type { Registration, RegistrationStatus } from "@/types";
import Link from "next/link";
import { RegistrationQR } from "./RegistrationQR";

export function StatusBadge({ status }: { status: RegistrationStatus }) {
  const [p] = usePage();
  return <span className={`badge badge--${status}`}>{p[status]}</span>;
}

/** Registration details; the QR is rendered ONLY for approved registrations. */
export function RegistrationSummary({ registration }: { registration: Registration }) {
  const [p, lang] = usePage();
  const en = lang === "en";
  const category = categories[registration.category];
  const approved = registration.status === "approved";

  return (
    <div className="ticket">
      <div className="ticket-info">
        <dl>
          <div>
            <dt>{p.sStatus}</dt>
            <dd>
              <StatusBadge status={registration.status} />
            </dd>
          </div>
          <div>
            <dt>{p.sName}</dt>
            <dd>{registration.values.fullName}</dd>
          </div>
          <div>
            <dt>{p.sCategory}</dt>
            <dd>{en ? CATEGORY_EN[registration.category].name : category.title.replace(/^تسجيل /, "")}</dd>
          </div>
          {registration.sessionLabel && (
            <div>
              <dt>{p.sSession}</dt>
              <dd>{registration.sessionLabel}</dd>
            </div>
          )}
          <div>
            <dt>{p.sRef}</dt>
            <dd dir="ltr" className="ref">
              {registration.id}
            </dd>
          </div>
          <div>
            <dt>{p.sEvent}</dt>
            <dd>
              {en ? EVENT.nameEn : EVENT.name} — {en ? EVENT.dateEn : EVENT.date}
              <br />
              {en ? EVENT.venueEn : EVENT.venue}
            </dd>
          </div>
        </dl>
      </div>

      {approved ? (
        <div className="qr-approved">
          <RegistrationQR value={registration.id} />
          <Link href={`/ticket/${registration.id}`} className="btn btn--primary">
            {p.viewTicket}
          </Link>
        </div>
      ) : (
        <div className="qr-locked" role="note">
          <p>
            {registration.status === "rejected" ? p.qrRejected : p.qrPending}
          </p>
        </div>
      )}
    </div>
  );
}
