"use client";

import Link from "next/link";
import { CheckCircle2, Clock, Loader2, Search, Ticket, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { categories } from "@/config/categories";
import { extractReference } from "@/lib/qr/payload";
import { findReply } from "@/lib/services/registration-service";
import { CATEGORY_EN } from "@/config/i18n-pages";
import { usePage } from "@/lib/lang";
import type { CategoryId, Registration } from "@/types";
import { RegistrationQR } from "./RegistrationQR";

const formatDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }).format(new Date(iso));

/** What the organisers answered, shown for one reference code. */
function Reply({ registration }: { registration: Registration }) {
  const [p] = usePage();
  const { status, values, decidedAt, declineReason, id } = registration;
  const view = {
    pending: { icon: Clock, title: p.replyPendingTitle, text: p.replyPendingText },
    approved: { icon: CheckCircle2, title: p.replyOkTitle, text: p.replyOkText },
    rejected: { icon: XCircle, title: p.replyNoTitle, text: p.replyNoText },
  }[status];
  const Icon = view.icon;

  return (
    <article className={`reply reply--${status}`}>
      <Icon size={44} aria-hidden="true" />
      <p className="reply-name">{values.fullName}</p>
      <h3>{view.title}</h3>
      {status === "rejected" && declineReason && <p className="reply-reason">{p.reason} {declineReason}</p>}
      <p>{view.text}</p>
      {status === "approved" && (
        <>
          <RegistrationQR value={id} />
          <Link href={`/ticket/${id}`} className="btn btn--primary">
            <Ticket size={18} aria-hidden="true" /> {p.viewTicket}
          </Link>
        </>
      )}
      {decidedAt && <small>{p.repliedOn} {formatDate(decidedAt, p.locale)}</small>}
    </article>
  );
}

/** The visitor types the reference code to read the answer to their request in this category. */
export function ReplyLookup({ categoryId, initialCode = "" }: { categoryId: CategoryId; initialCode?: string }) {
  const [p, lang] = usePage();
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Registration | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  async function lookup(value: string) {
    const reference = extractReference(value);
    setResult(null);
    if (!reference) {
      setProblem(p.needCode);
      return;
    }
    setCode(reference);
    setProblem(null);
    setLoading(true);
    try {
      const found = await findReply(categoryId, reference);
      setResult(found);
      if (!found) setProblem(lang === "en" ? `No request with this code was found in ${CATEGORY_EN[categoryId].name}.` : `لم يتم العثور على طلب بهذا الرقم في ${categories[categoryId].title}.`);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : p.unexpected);
    } finally {
      setLoading(false);
    }
  }

  // a code arriving in the address (from the message staff send) is looked up straight away
  useEffect(() => {
    if (initialCode) void Promise.resolve().then(() => lookup(initialCode));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, for the code the page opened with
  }, []);

  return (
    <div className="reply-box">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(code);
        }}
      >
        <div className="field">
          <label htmlFor={`code-${categoryId}`}>{p.refLabel}</label>
          <input
            id={`code-${categoryId}`}
            className="input"
            dir="ltr"
            autoComplete="off"
            spellCheck={false}
            placeholder="AB12"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <p className="hint">{p.replyHint}</p>
        </div>
        <button type="submit" className="btn btn--primary" disabled={loading || !code.trim()}>
          {loading ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <Search size={18} aria-hidden="true" />} {p.showReply}
        </button>
      </form>
      {problem && (
        <p role="alert" className="error error--block">
          {problem}
        </p>
      )}
      <div aria-live="polite">{result && <Reply registration={result} />}</div>
    </div>
  );
}
