"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { usePage } from "@/lib/lang";

export interface NavItem {
  label: string;
  href: string;
}

/**
 * Per-page navbar. Each page passes its OWN items (e.g. in-page sections), so a
 * category page never links to another category's registration.
 */
export function Header({ items = [], logoHref = "/", action }: { items?: NavItem[]; logoHref?: string; action?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [p] = usePage();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href={logoHref} className="header-logo" aria-label={p.topAria}>
          <Logo priority />
        </Link>

        {/* menu, language switch and mobile button together at the far end of the bar */}
        <div className="header-end">
          {items.length > 0 && (
            <nav className="nav-desktop" aria-label={p.navAria}>
              {items.map((i) => (
                <Link key={i.href} href={i.href}>
                  {i.label}
                </Link>
              ))}
            </nav>
          )}

          {action}

          {items.length > 0 && (
            <button
              type="button"
              className="nav-toggle"
              aria-label={open ? p.menuClose : p.menuOpen}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          )}
        </div>
      </div>

      {open && items.length > 0 && (
        <nav id="mobile-nav" className="nav-mobile" aria-label={p.navAria}>
          {items.map((i) => (
            <Link key={i.href} href={i.href} onClick={() => setOpen(false)}>
              {i.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
