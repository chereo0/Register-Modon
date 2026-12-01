import type { Metadata } from "next";
import { RegistrationsView } from "@/components/admin/RegistrationsView";

export const metadata: Metadata = { title: "كل الطلبات" };

export default function Page() {
  return <RegistrationsView />;
}
