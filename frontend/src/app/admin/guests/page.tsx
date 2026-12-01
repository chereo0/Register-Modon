import type { Metadata } from "next";
import { RegistrationsView } from "@/components/admin/RegistrationsView";

export const metadata: Metadata = { title: "الضيوف" };

export default function Page() {
  return <RegistrationsView category="guests" />;
}
