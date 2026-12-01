import { categories } from "@/config/categories";
import { EVENT } from "@/config/event";
import type { EmailKind, Registration } from "@/types";

export interface EmailContent {
  subject: string;
  greeting: string;
  paragraphs: string[];
  /** Details table shown under the text. */
  details: { label: string; value: string }[];
  /** Approved emails carry the QR (the registration ID, never personal data). */
  qrValue?: string;
  /** Path of the visitor ticket page; the real email must prepend the site origin. */
  ticketPath?: string;
  ticketLabel?: string;
  closing: string;
}

/**
 * Single source for the email text. The same content drives the on-screen preview
 * and (later) the real message built by the backend mail service.
 */
export function buildEmail(registration: Registration, kind: EmailKind, reason?: string): EmailContent {
  const cat = categories[registration.category];
  const catName = cat.title.replace(/^تسجيل /, "");
  const name = registration.values.fullName;

  if (kind === "approved") {
    const details = [
      { label: "الفئة", value: catName },
      ...(registration.sessionLabel ? [{ label: "الفترة", value: registration.sessionLabel }] : []),
      { label: "التاريخ", value: EVENT.date },
      { label: "الموقع", value: EVENT.venue },
      { label: "رقم المرجع", value: registration.id },
    ];
    return {
      subject: `تم اعتماد تسجيلك في ${EVENT.name}`,
      greeting: `عزيزي/عزيزتي ${name}،`,
      paragraphs: [
        `يسعدنا إبلاغكم بأنه تم اعتماد تسجيلكم في ${EVENT.name} ${EVENT.edition} بصفة (${catName}).`,
        "يرجى إبراز رمز QR المرفق أدناه عند بوابة الدخول، ويمكنكم طباعته أو عرضه من هاتفكم.",
      ],
      details,
      qrValue: registration.id,
      ticketPath: `/ticket/${registration.id}`,
      ticketLabel: "عرض بطاقة الدخول",
      closing: "نتطلع لاستقبالكم.",
    };
  }

  return {
    subject: `بشأن طلب تسجيلكم في ${EVENT.name}`,
    greeting: `عزيزي/عزيزتي ${name}،`,
    paragraphs: [
      `نشكركم على اهتمامكم بحضور ${EVENT.name} ${EVENT.edition}.`,
      `نأسف لإبلاغكم بأنه تعذّر اعتماد طلب تسجيلكم بصفة (${catName}).`,
      ...(reason ? [`السبب: ${reason}`] : []),
      "إن كنتم ترون أن ذلك غير صحيح، يرجى التواصل مع فريق التنظيم.",
    ],
    details: [{ label: "رقم المرجع", value: registration.id }],
    closing: "مع خالص التحية.",
  };
}

/** Plain-text form, handy for the email log and for a backend that sends text emails. */
export function emailToText(c: EmailContent): string {
  return [
    c.greeting,
    "",
    ...c.paragraphs,
    "",
    ...c.details.map((d) => `${d.label}: ${d.value}`),
    ...(c.ticketPath ? ["", `${c.ticketLabel}: {SITE_URL}${c.ticketPath}`] : []),
    "",
    c.closing,
  ].join("\n");
}

/** The message staff copy and send by hand: the email text with working links for this site. */
export function messageText(registration: Registration, kind: EmailKind, origin: string): string {
  const content = buildEmail(registration, kind, registration.declineReason);
  const follow = `${origin}/register/${registration.category}/form?ref=${registration.id}#register`;
  return [
    content.subject,
    "",
    // plain text carries no picture, so point to the ticket link instead of an attached code
    emailToText(content).replace("{SITE_URL}", origin).replace("رمز QR المرفق أدناه", "رمز QR من رابط بطاقة الدخول أدناه"),
    "",
    `لعرض الرد في أي وقت: ${follow}`,
    `رقم المرجع: ${registration.id}`,
  ].join("\n");
}
