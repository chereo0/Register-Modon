import { randomInt } from "node:crypto";
import { Registration } from "../models/Registration.js";
import type { ValidRegistration } from "./validation.js";

// Letters without I and O so a code is never confused with 1 or 0.
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
/** Invitation code: two letters and two digits, e.g. KT47. Older registrations keep their long MDN-… reference. */
export const REF_RE = /^(?:[A-Z]{2}\d{2}|MDN-[A-Z]{3}-[A-Z0-9]{8})$/;

// shortcut: 24 x 24 x 100 = 57,600 codes; anyone with a code can open that ticket page (name only), so the public
// lookup is rate limited. Lengthen the code before a registration list could pass a few thousand people.
export function generateRef(): string {
  const letter = () => LETTERS[randomInt(LETTERS.length)];
  return `${letter()}${letter()}${String(randomInt(100)).padStart(2, "0")}`;
}

export class DuplicateRegistrationError extends Error {}

interface MongoDuplicate {
  code?: number;
  keyPattern?: Record<string, unknown>;
}

export async function createRegistration(data: ValidRegistration) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await Registration.create({ ...data, ref: generateRef() });
    } catch (error) {
      const { code, keyPattern } = error as MongoDuplicate;
      if (code !== 11000) throw error;
      // Short codes do collide sometimes: draw another one.
      if (keyPattern?.ref && attempt < 20) continue;
      if (keyPattern?.["values.email"]) throw new DuplicateRegistrationError();
      throw error;
    }
  }
}

export const findByRef = (ref: string) => Registration.findOne({ ref }).lean();

type Stored = NonNullable<Awaited<ReturnType<typeof findByRef>>> | Awaited<ReturnType<typeof createRegistration>>;

/**
 * Everything a visitor (anyone holding the reference) may see. Built field by field so that
 * contact details and private numbers can never leak by accident.
 */
export function toPublic(doc: Stored) {
  return {
    id: doc.ref,
    category: doc.category,
    values: { fullName: doc.values.fullName ?? "" },
    ...(doc.sessionLabel ? { sessionLabel: doc.sessionLabel } : {}),
    submittedAt: doc.submittedAt.toISOString(),
    status: doc.status,
    ...(doc.status !== "pending" && doc.decidedAt ? { decidedAt: doc.decidedAt.toISOString() } : {}),
    ...(doc.status === "rejected" && doc.declineReason ? { declineReason: doc.declineReason } : {}),
  };
}
