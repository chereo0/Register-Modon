"use client";

import Link from "next/link";
import { categories, categoryList } from "@/config/categories";
import { EVENT } from "@/config/event";
import { CATEGORY_EN } from "@/config/i18n-pages";
import { usePage } from "@/lib/lang";
import type { CategoryId } from "@/types";

/** Name of a category in the visitor's language. */
export function useCategoryName() {
  const [, lang] = usePage();
  return (id: CategoryId) => (lang === "en" ? CATEGORY_EN[id].name : categories[id].title.replace(/^تسجيل /, ""));
}

/** The heading of a status page; `category` is set on the page of one category. */
export function StatusHead({ category }: { category?: CategoryId }) {
  const [p, lang] = usePage();
  const name = useCategoryName();
  return (
    <div className="st-head">
      <p>{lang === "en" ? EVENT.nameEn : EVENT.name}</p>
      <h1>{category ? `${p.statusTitle} — ${name(category)}` : p.statusTitle}</h1>
      <span>{category ? p.statusSub : p.statusChoose}</span>
    </div>
  );
}

/** The category buttons of /status. */
export function StatusChoices() {
  const name = useCategoryName();
  return (
    <ul className="st-choices">
      {categoryList.map((c) => (
        <li key={c.id}>
          <Link href={`/status/${c.id}`} className="btn btn--primary">
            {name(c.id)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
