import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** Simple branded page for utility screens (status lookup, review). */
export function PageShell({ title, subtitle, wide, children }: { title: string; subtitle: string; wide?: boolean; children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="section">
        <div className={`container ${wide ? "" : "container--narrow"}`}>
          <h1 className="section-title">{title}</h1>
          <p className="section-sub">{subtitle}</p>
          <div className="panel">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  );
}
