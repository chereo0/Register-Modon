"use client";

import { useState, useSyncExternalStore } from "react";
import { usePage } from "@/lib/lang";
import type { CategoryId } from "@/types";
import { RegistrationFlow } from "./RegistrationFlow";
import { ReplyLookup } from "./ReplyLookup";

const noop = () => () => {};
const codeInAddress = () => new URLSearchParams(window.location.search).get("ref") ?? "";

/** A category's registration panel: send a new request, or read the answer to one with its code. */
export function RegistrationDesk({ categoryId, hideSwitch = false }: { categoryId: CategoryId; hideSwitch?: boolean }) {
  // empty while the page is rendered on the server
  const linked = useSyncExternalStore(noop, codeInAddress, () => "");
  const [p] = usePage();
  const [choice, setChoice] = useState<"new" | "reply" | null>(null);
  const tab = choice ?? (linked ? "reply" : "new");

  return (
    <>
      <div className="desk-tabs" role="tablist" aria-label={p.deskAria}>
        <button type="button" role="tab" aria-selected={tab === "new"} onClick={() => setChoice("new")}>
          {p.newTab}
        </button>
        <button type="button" role="tab" aria-selected={tab === "reply"} onClick={() => setChoice("reply")}>
          {p.haveRef}
        </button>
      </div>
      {/* the form stays mounted so typed details survive a look at the other tab */}
      <div role="tabpanel" hidden={tab !== "new"}>
        <RegistrationFlow categoryId={categoryId} hideSwitch={hideSwitch} />
      </div>
      {tab === "reply" && (
        <div role="tabpanel">
          <ReplyLookup key={linked} categoryId={categoryId} initialCode={linked} />
        </div>
      )}
    </>
  );
}
