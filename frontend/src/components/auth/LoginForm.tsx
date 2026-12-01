"use client";

import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { useEffect, useState } from "react";

const OFFLINE = "تعذر الاتصال بالخادم. تأكد من تشغيله ثم حاول مرة أخرى.";

/** Where to go after signing in: only the dashboard or a gate page of this site. */
function destination(): string {
  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  return /^\/(admin(\/[a-z-]+)*|check\/[A-Za-z0-9-]+)$/.test(next) ? next : "/admin";
}

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("error") === "server") {
      void Promise.resolve().then(() => setProblem(OFFLINE));
    }
  }, []);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim() || !password) {
      setProblem("أدخل البريد الإلكتروني وكلمة المرور.");
      return;
    }
    setLoading(true);
    setProblem(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        signal: AbortSignal.timeout(20_000),
      });
      if (res.ok) {
        // a full page load, so the dashboard check sees the new session
        window.location.assign(destination());
        return;
      }
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      setProblem(body?.error ?? OFFLINE);
    } catch {
      setProblem(OFFLINE);
    }
    setLoading(false);
  }

  return (
    <form className="lg-form" onSubmit={signIn} noValidate>
      <div className="field">
        <label htmlFor="lg-email">البريد الإلكتروني</label>
        <input id="lg-email" className="input" type="email" dir="ltr" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="field">
        <label htmlFor="lg-password">كلمة المرور</label>
        <div className="lg-password">
          <input id="lg-password" className="input" type={visible ? "text" : "password"} dir="ltr" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="button" aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"} aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
            {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {problem && (
        <p role="alert" className="error error--block">
          {problem}
        </p>
      )}
      <button type="submit" className="btn btn--primary btn--lg" disabled={loading}>
        {loading ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />} تسجيل الدخول
      </button>
    </form>
  );
}
