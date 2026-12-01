"use client";

import { Loader2, RefreshCw } from "lucide-react";
import type { ApiError } from "@/lib/services/api";

/** The error banner and first-load spinner shared by the dashboard screens. */
export function LoadState({ error, empty, onRetry }: { error?: ApiError; empty: boolean; onRetry: () => void }) {
  if (error) {
    return (
      <div className="error error--block dash-error" role="alert">
        <span>{error.message}</span>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" /> إعادة المحاولة
        </button>
      </div>
    );
  }
  if (empty) {
    return (
      <p className="dash-loading" role="status">
        <Loader2 size={20} className="spin" aria-hidden="true" /> جارٍ التحميل…
      </p>
    );
  }
  return null;
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (page: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav className="pager" aria-label="الصفحات">
      <button type="button" className="btn btn--ghost btn--sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        السابق
      </button>
      <span>
        صفحة {page} من {pages}
      </span>
      <button type="button" className="btn btn--ghost btn--sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        التالي
      </button>
    </nav>
  );
}
