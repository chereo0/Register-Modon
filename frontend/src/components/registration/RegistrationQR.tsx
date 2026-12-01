"use client";

import { Download } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useRef } from "react";
import { useQrPayload } from "@/hooks/useQrPayload";

/**
 * Dynamic QR for one registration. `value` must be the opaque registration ID only —
 * never personal data.
 */
export function RegistrationQR({ value }: { value: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const payload = useQrPayload(value);

  function download() {
    const svg = wrapRef.current?.querySelector("svg");
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => {
      const size = 1024;
      const pad = 64;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size + pad * 2;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, pad, pad, size, size);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `${value}.png`;
      a.click();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  }

  return (
    <div className="qr-block">
      <div className="qr-frame" ref={wrapRef}>
        <QRCodeSVG
          value={payload}
          level="M"
          marginSize={0}
          bgColor="#ffffff"
          fgColor="#0b2340"
          style={{ width: "100%", height: "auto", display: "block" }}
          title={`رمز QR للتسجيل ${value}`}
        />
      </div>
      <button type="button" className="btn btn--ghost" onClick={download}>
        <Download size={18} aria-hidden="true" /> تنزيل رمز QR
      </button>
    </div>
  );
}
