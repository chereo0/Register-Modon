"use client";

import { useSyncExternalStore } from "react";
import { SITE_URL } from "@/lib/qr/payload";

const noop = () => () => {};

/** Public address of the site: NEXT_PUBLIC_SITE_URL when set, otherwise the current origin ("" during server render). */
export function useSiteOrigin(): string {
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  return SITE_URL ?? origin;
}

/** True while the address is local (localhost / LAN), i.e. links will NOT work for visitors yet. */
export function isLocalOrigin(origin: string): boolean {
  return /^https?:\/\/(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(origin);
}
