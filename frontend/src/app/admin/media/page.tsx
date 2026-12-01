import type { Metadata } from "next";
import { RegistrationsView } from "@/components/admin/RegistrationsView";

export const metadata: Metadata = { title: "الإعلاميون" };

export default function Page() {
  return <RegistrationsView category="media" />;
}
