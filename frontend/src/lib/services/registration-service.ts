/** Registration submit and lookup. The backend (../Backend) validates and stores everything in MongoDB. */
import { normalizeSaudiMobile } from "@/lib/validation/registration";
import type { CategoryId, Registration, RegistrationValues } from "@/types";
import { callApi, toError } from "./api";

export async function submitRegistration(category: CategoryId, values: RegistrationValues): Promise<Registration> {
  const cleaned: RegistrationValues = { ...values, mobile: normalizeSaudiMobile(values.mobile) };
  // The server validates again and creates the reference, status and dates itself.
  const res = await callApi("/registrations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ category, values: cleaned }),
  });
  if (!res.ok) throw await toError(res);
  return (await res.json()) as Registration;
}

/**
 * Lookup by reference; null when there is no such registration. Throws when the server cannot be reached.
 * The backend returns public fields only: of `values`, just the full name.
 */
export async function findRegistration(id: string): Promise<Registration | null> {
  const res = await callApi(`/registrations/${encodeURIComponent(id.trim().toUpperCase())}`);
  if (res.status === 404) return null;
  if (!res.ok) throw await toError(res);
  return (await res.json()) as Registration;
}

/** The staff's answer for a reference code, from the category's own page; null when the code is not in it. */
export async function findReply(category: CategoryId, reference: string): Promise<Registration | null> {
  const res = await callApi(`/categories/${category}/replies/${encodeURIComponent(reference)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw await toError(res);
  return (await res.json()) as Registration;
}
