"use client";

import { useSyncExternalStore } from "react";
import { buildQrPayload } from "@/lib/qr/payload";

const noop = () => () => {};

/** The exact text encoded in the QR for a registration (a reception-check link). */
export function useQrPayload(id: string): string {
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  return buildQrPayload(id, origin);
}
