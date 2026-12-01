import type { Metadata } from "next";
import { CategoryPage } from "@/components/registration/CategoryPage";
import { categories } from "@/config/categories";

export const metadata: Metadata = { title: categories.nominees.title };

export default function Page() {
  return <CategoryPage categoryId="nominees" />;
}
