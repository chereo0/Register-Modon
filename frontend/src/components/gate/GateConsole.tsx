"use client";

import { Camera, CameraOff, ScanLine } from "lucide-react";
import { useCallback, useState } from "react";
import { extractReference } from "@/lib/qr/payload";
import { GateCard, type GateMode } from "./GateCard";
import { QrScanner } from "./QrScanner";
import "./gate.css";

/** A desk with a USB scanner wants the field ready; on a phone that would pop up the keyboard. */
function focusOnDesk(input: HTMLInputElement | null) {
  if (input && window.matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });
}

/**
 * Reception desk: scan with the device camera, or with a handheld/USB scanner (it "types" the QR text
 * into the field and presses Enter), or type a reference by hand.
 */
export function GateConsole({ mode = "enter" }: { mode?: GateMode }) {
  const exit = mode === "exit";
  const [text, setText] = useState("");
  // `scan` makes every reading a fresh check, even of the same code
  const [visitor, setVisitor] = useState<{ reference: string; scan: number } | null>(null);
  const [camera, setCamera] = useState(false);
  const [unreadable, setUnreadable] = useState(false);

  const show = useCallback((reference: string) => {
    setVisitor((last) => ({ reference, scan: (last?.scan ?? 0) + 1 }));
    setUnreadable(false);
    setCamera(false);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const reference = extractReference(text);
    if (reference) show(reference);
    else {
      setVisitor(null);
      setUnreadable(true);
    }
    setText("");
  }

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>{exit ? "بوابة الخروج" : "بوابة الدخول"}</h1>
          <p className="muted-dark">
            {exit
              ? "امسح رمز الزائر نفسه ثم اضغط «تسجيل خروج الزائر». يُحفظ وقت الخروج ويظهر في «من تم حضورهم»."
              : "امسح رمز الزائر ثم اضغط «تسجيل دخول الزائر». يُحفظ الحضور ووقته ويظهر في «من تم حضورهم»."}
          </p>
        </div>
      </div>

      <div className="gate-console">
        <button
          type="button"
          className="btn btn--primary btn--lg scanner-toggle"
          onClick={() => {
            setCamera((on) => !on);
            setVisitor(null);
            setUnreadable(false);
          }}
        >
          {camera ? <CameraOff size={20} aria-hidden="true" /> : <Camera size={20} aria-hidden="true" />}
          {camera ? "إيقاف الكاميرا" : visitor ? "مسح الزائر التالي" : "مسح بالكاميرا"}
        </button>

        {camera && <QrScanner onFound={show} />}

        <form className="gate-form" onSubmit={submit}>
          <input
            className="input"
            dir="ltr"
            ref={focusOnDesk}
            autoComplete="off"
            placeholder="رمز الدعوة مثل AB12"
            aria-label="رقم المرجع أو رابط الرمز"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn btn--ghost" disabled={!text.trim()}>
            <ScanLine size={20} aria-hidden="true" /> تحقق
          </button>
        </form>

        {unreadable && (
          <p role="alert" className="error error--block">
            تعذّر قراءة الرمز. تأكد من مسح رمز QR صحيح أو اكتب رقم المرجع كاملًا.
          </p>
        )}
        {visitor && !camera && <GateCard key={visitor.scan} reference={visitor.reference} mode={mode} />}
      </div>
    </>
  );
}
