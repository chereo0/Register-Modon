/**
 * Server-side copy of the registration categories and their fields.
 * The source of the form is frontend/src/config/categories.ts; tests/categories.test.ts
 * fails if the two drift apart.
 */
export const CATEGORY_IDS = ["guests", "nominees", "media"] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface FieldRule {
  required: boolean;
  /** 1 = personal details, 2 = category-specific (only asked when the details step is on) */
  step: 1 | 2;
  maxLength?: number;
  /** Allowed values of a select field. */
  options?: string[];
  /** Private identifier: returned to admins only. */
  sensitive?: boolean;
  /** Set on the field that chooses the session: option value -> text stored as sessionLabel. */
  sessionLabels?: Record<string, string>;
}

/** Mirrors FEATURES.detailsStep in the frontend. */
export const DETAILS_STEP: boolean = false;

const common: Record<string, FieldRule> = {
  fullName: { required: true, step: 1, maxLength: 80 },
  email: { required: true, step: 1, maxLength: 120 },
  mobile: { required: true, step: 1, maxLength: 20 },
  organization: { required: true, step: 1, maxLength: 100 },
  jobTitle: { required: true, step: 1, maxLength: 80 },
};

export const CATEGORIES: Record<CategoryId, { code: string; fields: Record<string, FieldRule> }> = {
  guests: {
    code: "GST",
    fields: {
      ...common,
      guestType: { required: true, step: 2, options: ["government", "private-sector", "partner", "other"] },
      invitationCode: { required: true, step: 2, maxLength: 40, sensitive: true },
      invitedBy: { required: false, step: 2, maxLength: 100 },
    },
  },
  nominees: {
    code: "NOM",
    fields: {
      ...common,
      session: {
        required: true,
        step: 2,
        options: ["main", "morning"],
        sessionLabels: {
          main: "الفترة الرئيسية — الحفل وإعلان الفائزين (7 – 9 مساءً)",
          morning: "الفترة الصباحية — ورش العمل (9 صباحًا – 1 مساءً)",
        },
      },
      nominationCategory: {
        required: true,
        step: 2,
        options: ["industry-leaders", "small-medium", "large-factories", "core-industries"],
      },
      nominationRef: { required: true, step: 2, maxLength: 40, sensitive: true },
      facilityName: { required: true, step: 2, maxLength: 120 },
    },
  },
  media: {
    code: "MED",
    fields: {
      ...common,
      mediaOrganization: { required: true, step: 2, maxLength: 100 },
      mediaRole: {
        required: true,
        step: 2,
        options: ["journalist", "photographer", "videographer", "producer", "technician"],
      },
      pressCardNumber: { required: true, step: 2, maxLength: 40, sensitive: true },
      equipment: { required: false, step: 2, maxLength: 300 },
    },
  },
};
