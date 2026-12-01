/**
 * What the reception QR (shown on the invitation card) contains: a link to the gate check page for that code.
 * It carries only the opaque invitation code — never names, phone numbers or other personal data.
 * Set NEXT_PUBLIC_SITE_URL in production so the link works from any phone (localhost does not).
 */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export const checkPath = (id: string) => `/check/${id}`;

export function buildQrPayload(id: string, origin: string): string {
  return `${SITE_URL ?? origin}${checkPath(id)}`;
}

const LONG_RE = /MDN-[A-Z]{3}-[A-Z0-9]{8}/; // codes issued before the short ones
// a bare code (KT47) or one at the end of a /ticket/… or /check/… link; never a random 2-letters-2-digits inside other text
const SHORT_RE = /^(?:.*\/(?:TICKET|CHECK)\/)?([A-Z]{2}\d{2})(?:[/?#].*)?$/;

/** Accepts a scanned link or a typed invitation code and returns the clean code, or null. */
export function extractReference(text: string): string | null {
  const t = text.trim().toUpperCase();
  return t.match(LONG_RE)?.[0] ?? t.match(SHORT_RE)?.[1] ?? null;
}
