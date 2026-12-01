"use client";

import type { CategoryId } from "@/types";
import { RegistrationDesk } from "./RegistrationDesk";

/**
 * Only the registration form, shown inside the category pages (public/register-<category>.html)
 * and the home page. Those pages size the frame from #embed-root.
 */
export function EmbeddedForm({ categoryId }: { categoryId: CategoryId }) {
  return (
    <main
      id="embed-root"
      // links such as "متابعة الطلب" must open the whole window, not the frame
      onClickCapture={(e) => {
        const href = (e.target as HTMLElement).closest("a")?.getAttribute("href");
        if (!href?.startsWith("/") || window.self === window.top) return;
        e.preventDefault();
        e.stopPropagation();
        window.top?.location.assign(href);
      }}
    >
      <div className="panel panel--mascot">
        <RegistrationDesk categoryId={categoryId} />
      </div>
    </main>
  );
}
