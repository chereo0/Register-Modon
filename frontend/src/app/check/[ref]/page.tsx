import type { Metadata } from "next";
import { Suspense } from "react";
import { GatePage } from "@/components/gate/GatePage";

export const metadata: Metadata = {
  title: "بوابة الدخول",
  robots: { index: false, follow: false },
};

/** Params are runtime data in Next 16, so they are read inside <Suspense>. */
async function Check({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  return <GatePage reference={decodeURIComponent(ref)} />;
}

export default function Page({ params }: { params: Promise<{ ref: string }> }) {
  return (
    <Suspense fallback={<main className="gate-page"><p className="gate-loading">جارٍ التحقق…</p></main>}>
      <Check params={params} />
    </Suspense>
  );
}
