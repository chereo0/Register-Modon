"use client";

import { EVENT } from "@/config/event";
import { usePage } from "@/lib/lang";

export function Footer() {
  const [, lang] = usePage();
  const en = lang === "en";
  return (
    <footer className="site-footer">
      <div className="container">
        <p>
          {en ? EVENT.nameEn : EVENT.name} — {en ? EVENT.editionEn : EVENT.edition}
        </p>
        <p className="muted">
          {en ? EVENT.organizerEn : EVENT.organizer} · {en ? EVENT.dateEn : EVENT.date} · {en ? EVENT.venueEn : EVENT.venue}
        </p>
      </div>
    </footer>
  );
}
