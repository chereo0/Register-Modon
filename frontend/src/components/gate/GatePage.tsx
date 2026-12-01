"use client";

import { Logo } from "@/components/ui/Logo";
import { GateCard } from "./GateCard";
import "./gate.css";

/** Standalone page opened when reception scans a visitor's QR with a phone camera. */
export function GatePage({ reference }: { reference: string }) {
  return (
    <main className="gate-page" id="main">
      <div style={{ width: "100%", maxWidth: 480 }}>
        <Logo className="gate-logo" priority />
        <GateCard reference={reference} />
      </div>
    </main>
  );
}
