import type { CategoryConfig } from "@/types";

/**
 * Feature switches.
 * detailsStep: the "تفاصيل التسجيل" step of the form (category-specific fields such as invitation code,
 * nomination number, press card number and session choice). OFF for now — flip to true to bring it back;
 * the fields, validation and dashboard support are all still in place.
 */
export const FEATURES = {
  detailsStep: false,
} as const;

/** Text under the form describing how a request is verified; matches what is actually collected. */
export function securityNoteFor(category: CategoryConfig): string {
  return FEATURES.detailsStep
    ? category.securityNote
    : "يُراجَع طلبك من فريق التنظيم، وتُفعَّل بطاقة الدخول بعد الاعتماد.";
}
