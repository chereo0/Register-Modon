"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Camera, DoorClosed, LayoutDashboard, LogOut, ListChecks, Mail, Menu, ScanLine, UserCheck, Users, X } from "lucide-react";
import { Avatar } from "./Avatar";
import { useEffect, useState, type ReactNode } from "react";
import { useStaffData } from "@/hooks/useStaffData";
import type { Stats } from "@/lib/services/admin-service";
import { Logo } from "@/components/ui/Logo";
import type { CategoryId } from "@/types";

const ICONS = { overview: LayoutDashboard, all: ListChecks, guests: Users, nominees: Award, media: Camera, emails: Mail, gate: ScanLine, exit: DoorClosed, attendance: UserCheck };

interface Item {
  href: string;
  label: string;
  icon: keyof typeof ICONS;
  category?: CategoryId;
  total?: boolean;
}

const ITEMS: Item[] = [
  { href: "/admin", label: "نظرة عامة", icon: "overview" },
  { href: "/admin/registrations", label: "كل الطلبات", icon: "all", total: true },
  { href: "/admin/guests", label: "الضيوف", icon: "guests", category: "guests" },
  { href: "/admin/nominees", label: "المرشحون", icon: "nominees", category: "nominees" },
  { href: "/admin/media", label: "الإعلاميون", icon: "media", category: "media" },
  { href: "/admin/emails", label: "سجل البريد", icon: "emails" },
  { href: "/admin/gate", label: "بوابة الدخول", icon: "gate" },
  { href: "/admin/exit", label: "بوابة الخروج", icon: "exit" },
  { href: "/admin/attendance", label: "من تم حضورهم", icon: "attendance" },
];

/**
 * Dashboard frame. The sidebar is on the LEFT as requested: the grid is forced LTR
 * for layout only, while all content keeps Arabic RTL direction.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: stats } = useStaffData<Stats>("/admin/stats");
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState<{ name: string; email: string } | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(setAccount)
      .catch(() => {});
  }, []);

  async function signOut() {
    setLeaving(true);
    const done = await fetch("/api/auth/logout", { method: "POST" }).then((r) => r.ok, () => false);
    // a full reload on purpose: it drops every dashboard page the router has kept
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (done) window.location.assign("/login");
    else {
      setLeaving(false);
      window.alert("تعذر تسجيل الخروج. تحقق من الاتصال وحاول مرة أخرى.");
    }
  }

  const pending = (item: Item) => (item.category ? stats?.byCategory[item.category].pending : stats?.pending) ?? 0;

  // demo data that earlier versions kept in this browser
  useEffect(() => {
    try {
      localStorage.removeItem("modon-mock-registrations");
      localStorage.removeItem("modon-mock-emails");
    } catch {}
  }, []);

  const nav = (
    <nav aria-label="لوحة التحكم" className="dash-nav">
      {ITEMS.map((item) => {
        const Cmp = ICONS[item.icon];
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        const count = item.total || item.category ? pending(item) : 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="dash-link"
            aria-current={active ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            <span className="ico">
              <Cmp size={18} aria-hidden="true" />
            </span>
            <span>{item.label}</span>
            {count > 0 && (
              <span className="dash-count" aria-label={`${count} قيد المراجعة`}>
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="dash">
      <aside className={`dash-side ${open ? "is-open" : ""}`}>
        <div className="dash-brand">
          <Logo />
          <button type="button" className="dash-close" aria-label="إغلاق القائمة" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <p className="dash-nav-label">القائمة</p>
        {nav}
        <div className="dash-user">
          <Avatar name={account?.name ?? "فريق التسجيل"} size="lg" />
          <div>
            <strong>{account?.name ?? "فريق التسجيل"}</strong>
            <small dir="ltr">{account?.email ?? ""}</small>
          </div>
          <button type="button" className="dash-logout" onClick={signOut} disabled={leaving} aria-label="تسجيل الخروج" title="تسجيل الخروج">
            <LogOut size={18} aria-hidden="true" />
          </button>
        </div>
      </aside>
      {open && <button type="button" className="dash-scrim" aria-label="إغلاق القائمة" onClick={() => setOpen(false)} />}

      <div className="dash-main">
        <header className="dash-top">
          <button type="button" className="dash-burger" aria-label="فتح القائمة" onClick={() => setOpen(true)}>
            <Menu size={22} />
          </button>
          <Link href="/admin" className="dash-top-logo" aria-label="نظرة عامة">
            <Logo />
          </Link>
        </header>
        <main id="main" className="dash-content">
          {children}
        </main>
      </div>
    </div>
  );
}
