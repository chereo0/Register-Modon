"use client";

import { ArrowLeft, ArrowRight, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LangSwitch } from "@/components/ui/LangSwitch";
import { Logo } from "@/components/ui/Logo";
import { usePage } from "@/lib/lang";

/** Top bar with a way back to the page the visitor came from (the main page if they opened this one directly). */
export function BackNav() {
  const router = useRouter();
  const [p, lang] = usePage();
  const Back = lang === "en" ? ArrowLeft : ArrowRight;

  function back() {
    // canGoBack covers this site's own history only; older browsers fall back to the history length
    const nav = (window as Window & { navigation?: { canGoBack: boolean } }).navigation;
    if (nav ? nav.canGoBack : window.history.length > 1) router.back();
    else router.push("/client");
  }

  return (
    <header className="st-nav">
      <button type="button" className="st-pill st-pill--solid" onClick={back}>
        <Back size={18} aria-hidden="true" /> {p.back}
      </button>
      <Link href="/client" className="st-brand" aria-label={p.homeAria}>
        <Logo priority />
      </Link>
      <div className="st-end">
        <LangSwitch inline className="st-pill" />
        <Link href="/client" className="st-pill">
          <Home size={17} aria-hidden="true" /> <span>{p.home}</span>
        </Link>
      </div>
    </header>
  );
}
