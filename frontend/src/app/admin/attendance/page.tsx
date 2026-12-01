import type { Metadata } from "next";
import { AttendanceView } from "@/components/admin/AttendanceView";

export const metadata: Metadata = { title: "من تم حضورهم" };

export default function Page() {
  return <AttendanceView />;
}
