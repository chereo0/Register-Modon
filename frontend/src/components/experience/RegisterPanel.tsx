"use client";

import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { categories, categoryList } from "@/config/categories";
import type { CategoryId } from "@/types";

/** The registration scene: choose a category (unless the page already has one), then the form. */
export function RegisterPanel({ category }: { category?: CategoryId }) {
  const [chosen, setChosen] = useState<CategoryId | null>(category ?? null);
  const watcher = useRef<ResizeObserver | null>(null);

  /** Keeps the frame exactly as tall as the form inside it. */
  function fit(frame: HTMLIFrameElement) {
    watcher.current?.disconnect();
    const root = frame.contentDocument?.getElementById("embed-root");
    if (!root) return;
    watcher.current = new ResizeObserver(() => {
      frame.style.height = `${Math.ceil(root.getBoundingClientRect().height)}px`;
    });
    watcher.current.observe(root);
  }

  if (!chosen) {
    return (
      <div className="xp-choices">
        {categoryList.map((c) => (
          <button key={c.id} type="button" className="xp-choice" onClick={() => setChosen(c.id)}>
            <strong>{c.heroTitle}</strong>
            <span>{c.intro}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="xp-form" data-xp-scroll data-lenis-prevent>
      <div className="xp-form-head">
        <h3>{categories[chosen].heroTitle}</h3>
        {!category && (
          <button type="button" className="xp-link" onClick={() => setChosen(null)}>
            <ArrowRight size={16} aria-hidden="true" /> تغيير الفئة
          </button>
        )}
      </div>
      <iframe
        key={chosen}
        className="xp-frame"
        title="نموذج التسجيل"
        src={`/register/${chosen}/embed`}
        // the frame can finish loading before React attaches onLoad
        ref={(frame) => {
          if (frame) fit(frame);
        }}
        onLoad={(e) => fit(e.currentTarget)}
      />
    </div>
  );
}
