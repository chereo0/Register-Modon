import type { Metadata } from "next";
import { BackNav } from "@/components/status/BackNav";
import { StatusChoices, StatusHead } from "@/components/status/StatusText";
import "./status.css";

export const metadata: Metadata = { title: "متابعة الطلب" };

/** Each category follows its requests on its own page, so the visitor first picks the one he registered in. */
export default function Page() {
  return (
    <div className="st-page">
      <div className="st-bg" aria-hidden="true" />
      <BackNav />
      <main id="main" className="st-main">
        <StatusHead />
        <StatusChoices />
      </main>
    </div>
  );
}
