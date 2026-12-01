"use client";

import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";
import { extractReference } from "@/lib/qr/payload";

const SCAN_EVERY_MS = 150;

function cameraProblem(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return "لم يُسمح باستخدام الكاميرا. اسمح بها من إعدادات المتصفح ثم أعد المحاولة.";
  if (name === "NotFoundError") return "لا توجد كاميرا في هذا الجهاز.";
  return "تعذر تشغيل الكاميرا. تأكد أن تطبيقًا آخر لا يستخدمها.";
}

/**
 * Reads a visitor's QR with the device camera and reports the registration reference it contains.
 * The picture stays on the device. Browsers allow the camera only on https:// (or on localhost).
 */
export function QrScanner({ onFound }: { onFound: (reference: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [unknown, setUnknown] = useState(false);

  useEffect(() => {
    let stopped = false;
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setTimeout>;
    const canvas = document.createElement("canvas");

    function read() {
      if (stopped) return;
      const source = video.current;
      if (source && source.videoWidth) {
        // a smaller picture decodes faster and is plenty for a QR held to the camera
        const scale = Math.min(1, 720 / Math.max(source.videoWidth, source.videoHeight));
        canvas.width = Math.round(source.videoWidth * scale);
        canvas.height = Math.round(source.videoHeight * scale);
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (context) {
          context.drawImage(source, 0, 0, canvas.width, canvas.height);
          const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(data, width, height, { inversionAttempts: "dontInvert" });
          if (code?.data) {
            const reference = extractReference(code.data);
            if (reference) {
              stopped = true;
              navigator.vibrate?.(120);
              onFound(reference);
              return;
            }
            setUnknown(true);
          }
        }
      }
      timer = setTimeout(read, SCAN_EVERY_MS);
    }

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setProblem("الكاميرا تعمل على المواقع الآمنة فقط (https). استخدم تطبيق الكاميرا في الجوال لمسح الرمز، أو اكتب رقم المرجع.");
        return;
      }
      try {
        const opened = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (stopped || !video.current) {
          opened.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = opened;
        video.current.srcObject = opened;
        await video.current.play();
        read();
      } catch (error) {
        if (!stopped) setProblem(cameraProblem(error));
      }
    }

    void start();
    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onFound]);

  if (problem) {
    return (
      <p role="alert" className="error error--block">
        {problem}
      </p>
    );
  }

  return (
    <div className="scanner">
      <div className="scanner-view">
        <video ref={video} playsInline muted aria-label="صورة الكاميرا" />
        <span aria-hidden="true" />
      </div>
      <p role="status">{unknown ? "هذا الرمز لا يخص التسجيل. وجّه الكاميرا إلى رمز الزائر." : "وجّه الكاميرا إلى رمز QR الخاص بالزائر."}</p>
    </div>
  );
}
