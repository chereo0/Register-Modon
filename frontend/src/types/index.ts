export type CategoryId = "guests" | "nominees" | "media";

export type FieldType = "text" | "email" | "tel" | "select" | "textarea";

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required: boolean;
  /** 1 = personal details step, 2 = category-specific step */
  step: 1 | 2;
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
  options?: FieldOption[];
  maxLength?: number;
  /** Mark the field whose value is the registrant's session. */
  isSession?: boolean;
  /** Private identifier: the mascot covers its eyes while this field is focused. */
  sensitive?: boolean;
}

export type IconKey =
  | "calendar"
  | "map-pin"
  | "clock"
  | "qr"
  | "mail"
  | "users"
  | "award"
  | "camera"
  | "presentation"
  | "shield"
  | "sun"
  | "moon"
  | "badge";

export interface Highlight {
  icon: IconKey;
  title: string;
  text: string;
}

export interface CategoryConfig {
  id: CategoryId;
  /** Short code used in registration references, e.g. GST */
  code: string;
  route: string;
  icon: IconKey;
  title: string;
  heroTitle: string;
  intro: string;
  description: string;
  highlights: Highlight[];
  successNote: string;
  /** Short badge text describing what is checked before the QR becomes valid. */
  securityLabel: string;
  /** Explains to the registrant why and how this category is verified. */
  securityNote: string;
  fields: FieldConfig[];
}

export type RegistrationValues = Record<string, string>;

/** pending = awaiting review; QR must NOT be honoured until approved. */
export type RegistrationStatus = "pending" | "approved" | "rejected";

export interface Registration {
  id: string;
  category: CategoryId;
  values: RegistrationValues;
  /** Selected session label, when the category has one. */
  sessionLabel?: string;
  submittedAt: string;
  status: RegistrationStatus;
  /** Set when staff approve or decline. */
  decidedAt?: string;
  /** Shown to the registrant when a request is declined. */
  declineReason?: string;
  /** Set when reception marks the visitor as entered at the gate. */
  checkedInAt?: string;
  checkedOutAt?: string;
}

export type EmailKind = "approved" | "declined";

/** One outgoing message in the staff email log. It stays "queued" until email sending is built. */
export interface EmailRecord {
  id: string;
  kind: EmailKind;
  state: "queued" | "sending" | "sent" | "failed";
  queuedAt: string;
  sentAt?: string;
  lastError?: string;
  registration: Registration;
}
