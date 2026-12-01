import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/ui/Logo";
import "./login.css";

export const metadata: Metadata = { title: "دخول الموظفين", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main id="main" className="lg-page">
      <div className="lg-card">
        <Logo className="lg-logo" priority />
        <h1>دخول لوحة التحكم</h1>
        <p>للعاملين في فريق التسجيل فقط.</p>
        <LoginForm />
      </div>
    </main>
  );
}
