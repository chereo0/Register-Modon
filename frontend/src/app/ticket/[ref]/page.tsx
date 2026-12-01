import type { Metadata } from "next";
import { Suspense } from "react";
import { TicketView } from "@/components/ticket/TicketView";
import "./ticket.css";

export const metadata: Metadata = {
  title: "بطاقة الدخول",
  robots: { index: false, follow: false },
};

/** Params are runtime data in Next 16, so they are read inside <Suspense>. */
async function Ticket({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  return <TicketView reference={ref} />;
}

export default function Page({ params }: { params: Promise<{ ref: string }> }) {
  return (
    <Suspense
      fallback={
        <main className="tk-page" id="main">
          <div className="tk-bg" aria-hidden="true" />
          <p className="tk-note">جارٍ تحميل البطاقة…</p>
        </main>
      }
    >
      <Ticket params={params} />
    </Suspense>
  );
}
