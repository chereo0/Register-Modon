import type { FieldConfig } from "@/types";

export type Lang = "en" | "ar";

/** Texts of the registration form in both languages. Only what the form shows; the success page and emails stay Arabic. */
export const UI = {
  en: {
    switchTo: "العربية",
    steps: ["Your details", "Review"],
    stepsLabel: "Registration steps",
    optional: " (optional)",
    choose: "Choose...",
    back: "Back",
    next: "Next",
    submit: "Confirm registration",
    sending: "Sending...",
    failed: "Could not send the request. Please try again.",
    unexpected: "Something went wrong.",
    emailRequired: "Email is required",
    emailInvalid: "Enter a valid email address",
    mobileRequired: "Mobile number is required",
    mobileInvalid: "Enter a valid Saudi mobile number, e.g. 0501234567",
    max: (n: number) => `Maximum ${n} characters`,
    required: (label: string) => `${label} is required`,
    pick: (label: string) => `Please choose ${label}`,
    badChoice: "Invalid choice",
  },
  ar: {
    switchTo: "English",
    steps: ["بياناتك", "المراجعة"],
    stepsLabel: "خطوات التسجيل",
    optional: " (اختياري)",
    choose: "اختر...",
    back: "السابق",
    next: "التالي",
    submit: "تأكيد التسجيل",
    sending: "جارٍ الإرسال...",
    failed: "تعذر إرسال الطلب. حاول مرة أخرى.",
    unexpected: "حدث خطأ غير متوقع.",
    emailRequired: "البريد الإلكتروني مطلوب",
    emailInvalid: "صيغة البريد الإلكتروني غير صحيحة",
    mobileRequired: "رقم الجوال مطلوب",
    mobileInvalid: "أدخل رقم جوال سعودي صحيح، مثال: 0501234567",
    max: (n: number) => `الحد الأقصى ${n} حرفًا`,
    required: (label: string) => `${label} مطلوب`,
    pick: (label: string) => `يرجى اختيار ${label}`,
    badChoice: "اختيار غير صالح",
  },
} as const;

// shortcut: only the five shared personal fields have English text; the category-specific fields (hidden while
// FEATURES.detailsStep is off) keep their Arabic text. Add them here before turning that step on.
const EN: Record<string, Pick<FieldConfig, "label" | "placeholder" | "hint">> = {
  fullName: { label: "Full name", placeholder: "Name as it will appear on your entry badge" },
  email: { label: "Email", placeholder: "name@company.com", hint: "Your registration confirmation will be sent to this email." },
  mobile: { label: "Mobile number", placeholder: "05xxxxxxxx", hint: "Saudi mobile number, e.g. 0501234567" },
  organization: { label: "Organization / company", placeholder: "Organization or company name" },
  jobTitle: { label: "Job title", placeholder: "Job title" },
};

export function localizeField(field: FieldConfig, lang: Lang): FieldConfig {
  const en = lang === "en" ? EN[field.name] : undefined;
  return en ? { ...field, ...en } : field;
}
