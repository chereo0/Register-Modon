"use client";

import { QRCodeSVG } from "qrcode.react";
import { buildEmail } from "@/lib/email/templates";
import type { EmailKind, Registration } from "@/types";
import { Logo } from "@/components/ui/Logo";
import { useQrPayload } from "@/hooks/useQrPayload";

/**
 * On-screen preview of the exact email that will be sent.
 * The header uses the navy band so the silver logo is only ever shown on a dark background (brand rule).
 * In a real email the QR must be a rendered image (PNG) built by the backend.
 */
export function EmailPreview({
  registration,
  kind,
  reason,
}: {
  registration: Registration;
  kind: EmailKind;
  reason?: string;
}) {
  const c = buildEmail(registration, kind, reason);
  const qrPayload = useQrPayload(registration.id);
  return (
    <article className="mail" aria-label="معاينة البريد الإلكتروني">
      <div className="mail-meta">
        <p>
          <span>إلى:</span> <bdi dir="ltr">{registration.values.email}</bdi>
        </p>
        <p>
          <span>الموضوع:</span> {c.subject}
        </p>
      </div>
      <div className="mail-body">
        <div className="mail-head">
          <Logo className="mail-logo" />
        </div>
        <div className="mail-content">
          <p className="mail-greeting">{c.greeting}</p>
          {c.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <dl className="mail-details">
            {c.details.map((d) => (
              <div key={d.label}>
                <dt>{d.label}</dt>
                <dd dir={d.label === "رقم المرجع" ? "ltr" : undefined}>{d.value}</dd>
              </div>
            ))}
          </dl>
          {c.qrValue && (
            <div className="mail-qr">
              <QRCodeSVG value={qrPayload} size={150} level="M" marginSize={0} bgColor="#ffffff" fgColor="#0b2340" />
              <small dir="ltr">{c.qrValue}</small>
            </div>
          )}
          {c.ticketPath && (
            <a className="mail-cta" href={c.ticketPath} target="_blank" rel="noreferrer">
              {c.ticketLabel}
            </a>
          )}
          <p>{c.closing}</p>
        </div>
      </div>
    </article>
  );
}
