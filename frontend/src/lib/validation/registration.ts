import { z } from "zod";
import { localizeField, UI, type Lang } from "@/config/i18n";
import type { CategoryConfig, RegistrationValues } from "@/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SAUDI_MOBILE_RE = /^(?:\+?966|00966|0)?(5\d{8})$/;

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_INDIC = "۰۱۲۳۴۵۶۷۸۹";

/** Convert Arabic-Indic / Persian digits to ASCII so Arabic keyboards validate correctly. */
export function toAsciiDigits(value: string): string {
  return value.replace(/[٠-٩۰-۹]/g, (ch) => {
    const a = ARABIC_INDIC.indexOf(ch);
    return String(a >= 0 ? a : PERSIAN_INDIC.indexOf(ch));
  });
}

/** Returns +9665XXXXXXXX when valid, otherwise the cleaned input. */
export function normalizeSaudiMobile(value: string): string {
  const cleaned = toAsciiDigits(value).replace(/[\s\-()]/g, "");
  const match = cleaned.match(SAUDI_MOBILE_RE);
  return match ? `+966${match[1]}` : cleaned;
}

export function isValidSaudiMobile(value: string): boolean {
  return SAUDI_MOBILE_RE.test(toAsciiDigits(value).replace(/[\s\-()]/g, ""));
}

/** Builds a dedicated zod schema from a category's own field configuration. */
export function buildRegistrationSchema(
  category: CategoryConfig,
  options: { detailsStep: boolean } = { detailsStep: true },
  lang: Lang = "ar",
) {
  const shape: Record<string, z.ZodType<string>> = {};
  const t = UI[lang];

  for (const field of category.fields.map((f) => localizeField(f, lang))) {
    const max = field.maxLength ?? 200;
    const tooLong = t.max(max);

    // Category-specific fields live in the "details" step; when that step is off they are simply not asked.
    if (field.step === 2 && !options.detailsStep) {
      shape[field.name] = z.string().trim().max(max, tooLong);
      continue;
    }
    let schema: z.ZodType<string>;

    switch (field.type) {
      case "email":
        schema = z
          .string()
          .trim()
          .min(1, t.emailRequired)
          .max(max, tooLong)
          .refine((v) => EMAIL_RE.test(v), t.emailInvalid);
        break;
      case "tel":
        schema = z
          .string()
          .trim()
          .min(1, t.mobileRequired)
          .refine(isValidSaudiMobile, t.mobileInvalid);
        break;
      case "select": {
        const allowed = (field.options ?? []).map((o) => o.value);
        schema = field.required
          ? z
              .string()
              .min(1, t.pick(field.label))
              .refine((v) => allowed.includes(v), t.badChoice)
          : z.string().refine((v) => v === "" || allowed.includes(v), t.badChoice);
        break;
      }
      default:
        schema = field.required
          ? z
              .string()
              .trim()
              .min(2, t.required(field.label))
              .max(max, tooLong)
          : z.string().trim().max(max, tooLong);
    }
    shape[field.name] = schema;
  }

  return z.object(shape);
}

export function emptyValues(category: CategoryConfig): RegistrationValues {
  return Object.fromEntries(category.fields.map((f) => [f.name, ""]));
}
