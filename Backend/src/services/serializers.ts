import type { CategoryId } from "../config/categories.js";
import type { EMAIL_KINDS, EMAIL_STATES, STATUSES } from "../models/Registration.js";

/** A stored registration as returned by lean queries (only the fields the API sends out). */
export interface StoredRegistration {
  ref: string;
  category: CategoryId;
  values: object;
  sessionLabel?: string | null;
  submittedAt: Date;
  status: (typeof STATUSES)[number];
  decidedAt?: Date | null;
  declineReason?: string | null;
  checkedInAt?: Date | null;
  checkedOutAt?: Date | null;
  emails?: StoredEmail[];
}

export interface StoredEmail {
  _id: unknown;
  kind: (typeof EMAIL_KINDS)[number];
  state: (typeof EMAIL_STATES)[number];
  queuedAt: Date;
  sentAt?: Date | null;
  lastError?: string | null;
}

const optional = <T>(key: string, value: T | null | undefined) => (value ? { [key]: value } : {});

/** Everything an administrator sees. */
export function toAdmin(doc: StoredRegistration) {
  return {
    id: doc.ref,
    category: doc.category,
    values: doc.values,
    ...optional("sessionLabel", doc.sessionLabel),
    submittedAt: doc.submittedAt.toISOString(),
    status: doc.status,
    ...optional("decidedAt", doc.decidedAt?.toISOString()),
    ...optional("declineReason", doc.status === "rejected" ? doc.declineReason : undefined),
    ...optional("checkedInAt", doc.checkedInAt?.toISOString()),
    ...optional("checkedOutAt", doc.checkedOutAt?.toISOString()),
  };
}

/** What reception needs at the door: who it is, not how to contact them. */
export function toGate(doc: StoredRegistration) {
  const { fullName = "", organization = "", jobTitle = "" } = doc.values as Record<string, string | undefined>;
  return {
    id: doc.ref,
    category: doc.category,
    values: { fullName, organization, jobTitle },
    ...optional("sessionLabel", doc.sessionLabel),
    submittedAt: doc.submittedAt.toISOString(),
    status: doc.status,
    ...optional("checkedInAt", doc.checkedInAt?.toISOString()),
    ...optional("checkedOutAt", doc.checkedOutAt?.toISOString()),
  };
}
