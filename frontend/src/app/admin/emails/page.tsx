import type { Metadata } from "next";
import { EmailsLog } from "@/components/admin/EmailsLog";

export const metadata: Metadata = { title: "سجل البريد" };

export default function Page() {
  return <EmailsLog />;
}
