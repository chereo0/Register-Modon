import type { Metadata } from "next";
import { GateConsole } from "@/components/gate/GateConsole";

export const metadata: Metadata = { title: "بوابة الدخول" };

export default function Page() {
  return <GateConsole />;
}
