"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";
import { messageText } from "@/lib/email/templates";
import { SITE_URL } from "@/lib/qr/payload";
import { copyText } from "@/lib/utils/copy";
import type { EmailKind, Registration } from "@/types";

/** Copies the reply as plain text, so staff can send it themselves (email sending is not built yet). */
export function CopyMessage({ registration, kind }: { registration: Registration; kind: EmailKind }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function copy() {
    const origin = SITE_URL ?? window.location.origin;
    const ok = await copyText(messageText(registration, kind, origin));
    setState(ok ? "done" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2500);
  }

  return (
    <button type="button" className="btn btn--ghost" onClick={copy}>
      {state === "done" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      <span role="status">{state === "done" ? "تم النسخ" : state === "failed" ? "تعذّر النسخ" : "نسخ الرسالة"}</span>
    </button>
  );
}
