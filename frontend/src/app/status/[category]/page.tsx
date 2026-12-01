import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StatusLookup } from "@/components/registration/StatusLookup";
import { BackNav } from "@/components/status/BackNav";
import { categories, categoryList } from "@/config/categories";
import { StatusHead } from "@/components/status/StatusText";
import type { CategoryId } from "@/types";
import "../status.css";

export const metadata: Metadata = { title: "متابعة الطلب" };

export function generateStaticParams() {
  return categoryList.map((c) => ({ category: c.id }));
}

/** Params are runtime data in Next 16, so they are read inside <Suspense> (same as the /check page). */
export default function Page({ params }: { params: Promise<{ category: string }> }) {
  return (
    <Suspense fallback={<div className="st-page" />}>
      <Status params={params} />
    </Suspense>
  );
}

/** Follow a request inside its own category: a code from another category is reported as not found. */
async function Status({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!(category in categories)) notFound();
  const id = category as CategoryId;
  return (
    <div className="st-page">
      <div className="st-bg" aria-hidden="true" />
      <BackNav />
      <main id="main" className="st-main">
        <StatusHead category={id} />
        <StatusLookup categoryId={id} />
      </main>
    </div>
  );
}
