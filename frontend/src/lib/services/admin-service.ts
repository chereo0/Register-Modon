/** Staff data and actions. The backend (../Backend) checks the session and applies the rules. */
import type { CategoryId, EmailRecord, Registration, RegistrationStatus } from "@/types";
import { staffRequest } from "./api";

export type Counts = Record<RegistrationStatus | "all", number>;

export interface RegistrationPage {
  items: Registration[];
  total: number;
  page: number;
  pages: number;
  counts: Counts;
}

export interface CategoryStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  checkedIn: number;
}

export interface Stats extends CategoryStats {
  byCategory: Record<CategoryId, CategoryStats>;
  recentPending: Registration[];
}

export interface EmailPage {
  items: EmailRecord[];
  total: number;
  page: number;
  pages: number;
}

export interface GateResponse {
  result: "ok" | "already" | "invalid" | "not-in";
  registration?: Registration;
}

/** Builds "?a=1&b=2", leaving out empty values. */
export function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") search.set(key, String(value));
  const text = search.toString();
  return text ? `?${text}` : "";
}

/* Screens that show staff data listen for this and reload after an action. */
const listeners = new Set<() => void>();
export function onDataChanged(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
const changed = () => listeners.forEach((listener) => listener());

async function act<T>(path: string, body?: unknown): Promise<T> {
  try {
    return await staffRequest<T>(path, body, "POST");
  } finally {
    // also after a refusal: someone else may have changed the request meanwhile
    changed();
  }
}

const one = (id: string) => `/admin/registrations/${encodeURIComponent(id)}`;

export const approveRegistration = (id: string) => act<Registration>(`${one(id)}/approve`);
export const declineRegistration = (id: string, reason: string) => act<Registration>(`${one(id)}/decline`, { reason });
export const resendEmail = (id: string) => act<Registration>(`${one(id)}/resend`);
export const checkInRegistration = (id: string) => act<GateResponse>(`/gate/${encodeURIComponent(id)}/check-in`);
export const checkOutRegistration = (id: string) => act<GateResponse>(`/gate/${encodeURIComponent(id)}/check-out`);
export const recordAttendanceExport = () => staffRequest<void>("/admin/attendance/export", undefined, "POST");

/** Decline reasons offered per category (editable). */
export const DECLINE_REASONS: Record<CategoryId, string[]> = {
  guests: ["رمز الدعوة غير صحيح أو منتهي", "الطلب مكرر", "البيانات المدخلة غير مكتملة"],
  nominees: ["رقم الترشح غير مطابق لقائمة المرشحين", "الطلب مكرر", "البيانات المدخلة غير مكتملة"],
  media: ["تعذّر التحقق من البطاقة الصحفية", "المؤسسة الإعلامية غير معتمدة لدى فريق الإعلام", "الطلب مكرر"],
};
