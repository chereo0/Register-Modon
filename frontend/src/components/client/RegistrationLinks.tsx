"use client";

import Link from "next/link";
import { ArrowDown, Check, Copy, Info } from "lucide-react";
import { useRef, useState } from "react";
import { categoryList } from "@/config/categories";
import { EVENT } from "@/config/event";
import { isLocalOrigin, useSiteOrigin } from "@/hooks/useSiteOrigin";
import type { CategoryId } from "@/types";
import { Icon } from "@/components/ui/icons";

/** Copies text; falls back to a hidden textarea where the Clipboard API is unavailable (older browsers, http). */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;inset-block-start:0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/**
 * Page for the client team: one card per category (styled like the page hero) with
 * "ابدأ التسجيل" to open that category's registration page and a copy-link button
 * to send the link to the visitors of that group.
 */
export function RegistrationLinks() {
  const origin = useSiteOrigin();
  const [copied, setCopied] = useState<CategoryId | null>(null);
  const [failed, setFailed] = useState<CategoryId | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function copy(id: CategoryId, url: string) {
    const ok = await copyText(url);
    setCopied(ok ? id : null);
    setFailed(ok ? null : id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCopied(null);
      setFailed(null);
    }, 2200);
  }

  return (
    <>
      <div className="cl-head">
        <div>
          <h1>روابط التسجيل</h1>
          <p className="cl-sub">لكل فئة رابط خاص. انسخ الرابط وأرسله للزوار المعنيين بهذه الفئة فقط.</p>
        </div>
      </div>

      {origin && isLocalOrigin(origin) && (
        <p className="mock-note" role="note">
          <Info size={16} aria-hidden="true" /> الروابط الحالية تعمل على هذا الجهاز فقط. بعد نشر الموقع على عنوانه الحقيقي تتحدث
          الروابط تلقائيًا ويمكن إرسالها للزوار.
        </p>
      )}

      <div className="link-grid">
        {categoryList.map((c) => {
          const url = `${origin}${c.route}`;
          const done = copied === c.id;
          return (
            <article key={c.id} className="link-card">
              <span className="link-ico">
                <Icon name={c.icon} size={22} />
              </span>
              <p className="link-eyebrow">{EVENT.name}</p>
              <h2>{c.heroTitle}</h2>
              <p className="link-intro">{c.intro}</p>

              <div className="link-url" dir="ltr" title={url}>
                {url || c.route}
              </div>

              <div className="link-actions">
                <Link href={c.route} className="btn btn--primary link-start" target="_blank" rel="noopener noreferrer">
                  ابدأ التسجيل <ArrowDown size={18} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  className={`link-copy ${done ? "is-done" : ""}`}
                  onClick={() => copy(c.id, url)}
                  aria-label={`نسخ رابط ${c.title}`}
                  title="نسخ الرابط"
                >
                  {done ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
                </button>
              </div>
              <p className="link-status" role="status" aria-live="polite">
                {done ? "تم نسخ الرابط" : failed === c.id ? "تعذّر النسخ، انسخ الرابط يدويًا" : " "}
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}
