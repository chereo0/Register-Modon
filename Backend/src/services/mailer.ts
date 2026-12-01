/** Sends the queued approval / decline email to the registrant (Arabic, right-to-left, QR attached on approval). */
import nodemailer, { type Transporter } from "nodemailer";
import QRCode from "qrcode";
import type { Env } from "../config/env.js";
import { Registration } from "../models/Registration.js";
import type { StoredRegistration } from "./serializers.js";

// shortcut: event facts are copied from frontend/src/config/event.ts, update both if the event changes
const EVENT = { name: "جائزة مدن للتميز الصناعي", edition: "النسخة الثانية", date: "22 ديسمبر 2025", venue: "هيلتون غرناطة، الرياض" };
const CATEGORY_NAMES = { guests: "الضيوف", nominees: "المرشحين", media: "الإعلاميين" } as const;

let transport: Transporter | undefined;
let from = "";
let siteUrl = "";

/** Turns sending on when SMTP_USER and SMTP_PASS are set; otherwise `deliver` does nothing. */
export function configureMailer(env: Env) {
  siteUrl = env.PUBLIC_SITE_URL;
  if (!env.SMTP_USER || !env.SMTP_PASS) return false;
  from = env.MAIL_FROM || `"${EVENT.name}" <${env.SMTP_USER}>`;
  transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  return true;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function buildMessage(doc: Pick<StoredRegistration, "ref" | "category" | "sessionLabel" | "declineReason" | "values">, kind: "approved" | "declined", origin: string) {
  const { fullName = "" } = doc.values as Record<string, string | undefined>;
  const cat = CATEGORY_NAMES[doc.category];
  const rows: [string, string][] = [["الفئة", cat], ...(doc.sessionLabel ? [["الفترة", doc.sessionLabel] as [string, string]] : [])];
  let subject: string;
  let paragraphs: string[];
  let link = "";
  if (kind === "approved") {
    subject = `تم اعتماد تسجيلك في ${EVENT.name}`;
    paragraphs = [
      `يسعدنا إبلاغكم بأنه تم اعتماد تسجيلكم في ${EVENT.name} ${EVENT.edition} بصفة (${cat}).`,
      "امسحوا رمز QR المرفق أدناه بكاميرا الهاتف لفتح بطاقة الدعوة، ثم أبرزوا رمز الدخول الظاهر فيها عند البوابة.",
    ];
    rows.push(["التاريخ", EVENT.date], ["الموقع", EVENT.venue]);
    link = `${origin}/ticket/${doc.ref}`;
  } else {
    subject = `بشأن طلب تسجيلكم في ${EVENT.name}`;
    paragraphs = [
      `نشكركم على اهتمامكم بحضور ${EVENT.name} ${EVENT.edition}.`,
      `نأسف لإبلاغكم بأنه تعذّر اعتماد طلب تسجيلكم بصفة (${cat}).`,
      ...(doc.declineReason ? [`السبب: ${doc.declineReason}`] : []),
      "إن كنتم ترون أن ذلك غير صحيح، يرجى التواصل مع فريق التنظيم.",
    ];
  }
  rows.push(["رمز الدعوة", doc.ref]);

  const text = [`عزيزي/عزيزتي ${fullName}،`, "", ...paragraphs, "", ...rows.map(([k, v]) => `${k}: ${v}`), ...(link ? ["", `عرض بطاقة الدخول: ${link}`] : [])].join("\n");
  const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:560px;margin:auto;line-height:1.8;color:#222">
<p>عزيزي/عزيزتي ${esc(fullName)}،</p>
${paragraphs.map((p) => `<p>${esc(p)}</p>`).join("\n")}
<table style="border-collapse:collapse;width:100%">${rows.map(([k, v]) => `<tr><td style="padding:6px;border-bottom:1px solid #eee;color:#666">${esc(k)}</td><td style="padding:6px;border-bottom:1px solid #eee"><b>${esc(v)}</b></td></tr>`).join("")}</table>
${kind === "approved" ? `<p style="text-align:center"><img src="cid:qr" alt="QR" width="220" height="220"></p><p style="text-align:center"><a href="${esc(link)}">عرض بطاقة الدخول</a></p>` : ""}
<p>${kind === "approved" ? "نتطلع لاستقبالكم." : "مع خالص التحية."}</p></div>`;
  return { subject, text, html };
}

/** Sends the newest queued email of this registration and records the result. No-op when sending is not configured. */
export async function deliver(ref: string) {
  if (!transport) return;
  const doc = await Registration.findOne({ ref }).lean();
  const email = doc?.emails.findLast((e) => e.state === "queued");
  if (!doc || !email) return;

  // claim it first so two requests cannot send the same email twice
  const claimed = await Registration.updateOne(
    { ref, emails: { $elemMatch: { _id: email._id, state: "queued" } } },
    { $set: { "emails.$.state": "sending" }, $inc: { "emails.$.attempts": 1 } },
  );
  if (!claimed.modifiedCount) return;

  try {
    const to = (doc.values as unknown as Record<string, string>).email;
    const msg = buildMessage(doc as unknown as StoredRegistration, email.kind, siteUrl);
    await transport.sendMail({
      from,
      to,
      ...msg,
      // the QR opens the invitation card; the card then shows the reception QR
      attachments: email.kind === "approved" ? [{ filename: "qr.png", cid: "qr", content: await QRCode.toBuffer(`${siteUrl}/ticket/${ref}`, { width: 440, margin: 2 }) }] : [],
    });
    await Registration.updateOne({ ref, "emails._id": email._id }, { $set: { "emails.$.state": "sent", "emails.$.sentAt": new Date() }, $unset: { "emails.$.lastError": 1 } });
  } catch (error) {
    const lastError = (error instanceof Error ? error.message : String(error)).slice(0, 500);
    await Registration.updateOne({ ref, "emails._id": email._id }, { $set: { "emails.$.state": "failed", "emails.$.lastError": lastError } });
    console.error(`Email for ${ref} failed: ${lastError}`);
  }
}
