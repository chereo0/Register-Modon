import { CATEGORIES, CATEGORY_IDS, DETAILS_STEP, type CategoryId, type FieldRule } from "../config/categories.js";

// Same rules as frontend/src/lib/validation/registration.ts; the server never relies on the browser's check.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SAUDI_MOBILE_RE = /^(?:\+?966|00966|0)?(5\d{8})$/;
const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_INDIC = "۰۱۲۳۴۵۶۷۸۹";

const toAsciiDigits = (value: string) =>
  value.replace(/[٠-٩۰-۹]/g, (ch) => {
    const a = ARABIC_INDIC.indexOf(ch);
    return String(a >= 0 ? a : PERSIAN_INDIC.indexOf(ch));
  });

const LABELS: Record<string, string> = {
  fullName: "الاسم الكامل",
  email: "البريد الإلكتروني",
  mobile: "رقم الجوال",
  organization: "الجهة / الشركة",
  jobTitle: "المسمى الوظيفي",
};

export interface ValidRegistration {
  category: CategoryId;
  values: Record<string, string>;
  sessionLabel?: string;
}

export type ValidationResult = { ok: true; data: ValidRegistration } | { ok: false; fields: Record<string, string> };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function checkField(name: string, rule: FieldRule, value: string): { value: string } | { error: string } {
  const label = LABELS[name] ?? name;
  if (!value) return rule.required ? { error: `${label} مطلوب` } : { value };
  if (name === "mobile") {
    const match = toAsciiDigits(value).replace(/[\s\-()]/g, "").match(SAUDI_MOBILE_RE);
    return match ? { value: `+966${match[1]}` } : { error: "أدخل رقم جوال سعودي صحيح، مثال: 0501234567" };
  }
  if (rule.options) return rule.options.includes(value) ? { value } : { error: "اختيار غير صالح" };
  const max = rule.maxLength ?? 200;
  if (value.length > max) return { error: `الحد الأقصى ${max} حرفًا` };
  if (name === "email") {
    return EMAIL_RE.test(value) ? { value: value.toLowerCase() } : { error: "صيغة البريد الإلكتروني غير صحيحة" };
  }
  if (rule.required && value.length < 2) return { error: `${label} مطلوب` };
  return { value };
}

/** Checks a submitted body and returns only the values that should be stored. */
export function validateRegistration(body: unknown, detailsStep: boolean = DETAILS_STEP): ValidationResult {
  if (!isObject(body)) return { ok: false, fields: { body: "طلب غير صالح" } };
  const category = CATEGORY_IDS.find((id) => id === body.category);
  if (!category) return { ok: false, fields: { category: "فئة غير معروفة" } };
  if (!isObject(body.values)) return { ok: false, fields: { values: "البيانات مفقودة" } };

  const rules = CATEGORIES[category].fields;
  const errors: Record<string, string> = {};
  const values: Record<string, string> = {};
  let sessionLabel: string | undefined;

  for (const name of Object.keys(body.values)) {
    if (!Object.hasOwn(rules, name)) errors.values = "حقول غير معروفة";
  }

  for (const [name, rule] of Object.entries(rules)) {
    // Category-specific fields are not asked, and not stored, while the details step is off.
    if (rule.step === 2 && !detailsStep) continue;
    const raw = Object.hasOwn(body.values, name) ? body.values[name] : "";
    if (typeof raw !== "string") {
      errors[name] = "قيمة غير صالحة";
      continue;
    }
    const result = checkField(name, rule, raw.trim());
    if ("error" in result) errors[name] = result.error;
    else if (result.value) {
      values[name] = result.value;
      sessionLabel = rule.sessionLabels?.[result.value] ?? sessionLabel;
    }
  }

  if (Object.keys(errors).length) return { ok: false, fields: errors };
  return { ok: true, data: { category, values, ...(sessionLabel ? { sessionLabel } : {}) } };
}
