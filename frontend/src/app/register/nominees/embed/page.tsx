import type { Metadata } from "next";
import { EmbeddedForm } from "@/components/registration/EmbeddedForm";
import { categories } from "@/config/categories";

export const metadata: Metadata = { title: categories.nominees.title, robots: { index: false, follow: false } };

export default function Page() {
  return <EmbeddedForm categoryId="nominees" />;
}
