"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Renders the OFFICIAL Modon Award logo file — never a recreation.
 * Drop the original file at: public/assets/logo/modon-award-logo.png
 * (or change LOGO_SRC). Natural proportions are preserved via `height:auto`.
 * While the file is missing, an unobtrusive empty slot is shown instead of
 * a text imitation of the logo.
 */
export const LOGO_SRC = "/assets/logo/modon-award-logo.png";

export function Logo({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  const [missing, setMissing] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // The image can fail before hydration, in which case onError never fires.
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setMissing(true);
  }, []);

  if (missing) {
    return <span className={`logo logo--missing ${className}`} role="img" aria-label="شعار جائزة مدن للتميز الصناعي" />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- original asset, must not be re-encoded or resized
    <img
      ref={ref}
      className={`logo ${className}`}
      src={LOGO_SRC}
      alt="شعار جائزة مدن للتميز الصناعي"
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setMissing(true)}
    />
  );
}
