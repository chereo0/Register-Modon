import { NextResponse, type NextRequest } from "next/server";

const API = process.env.API_ORIGIN ?? "http://127.0.0.1:4000";

/**
 * The dashboard and the gate pages open only with a valid staff session. The backend decides; if it says no, or cannot be
 * reached, the visitor is sent to the sign-in page.
 */
export async function proxy(request: NextRequest) {
  const session = request.cookies.get("modon_session")?.value;
  let problem: "server" | null = null;

  if (session) {
    try {
      const res = await fetch(`${API}/api/auth/me`, {
        headers: { cookie: `modon_session=${encodeURIComponent(session)}` },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const page = NextResponse.next();
        // so the browser's back button cannot show the dashboard again after signing out
        page.headers.set("Cache-Control", "no-store");
        return page;
      }
      if (res.status !== 401) problem = "server";
    } catch {
      problem = "server";
    }
  }

  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname);
  if (problem) login.searchParams.set("error", problem);
  return NextResponse.redirect(login);
}

export const config = { matcher: ["/admin", "/admin/:path*", "/check/:path*"] };
