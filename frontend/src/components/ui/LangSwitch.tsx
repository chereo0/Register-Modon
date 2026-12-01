"use client";

import { Languages } from "lucide-react";
import { useEffect } from "react";
import { UI } from "@/config/i18n";
import { flip, setLang, useLang } from "@/lib/lang";

/**
 * Arabic / English button for a whole page: flips the page content (#main) in 3D and swaps the language.
 * It also keeps <html lang dir> in step with the saved choice.
 */
export function LangSwitch({ inline = false, className }: { inline?: boolean; className?: string }) {
  const lang = useLang();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  }, [lang]);

  return (
    <button
      type="button"
      className={`${className ?? "btn btn--ghost"} lang-switch${inline ? "" : " lang-switch--float"}`}
      lang={lang === "en" ? "ar" : "en"}
      onClick={() => void flip(document.getElementById("main"), () => setLang(lang === "en" ? "ar" : "en", true))}
    >
      <Languages size={16} aria-hidden="true" /> {UI[lang].switchTo}
    </button>
  );
}
