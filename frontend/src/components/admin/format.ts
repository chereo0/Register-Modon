/** Gregorian date + Latin digits, matching the rest of the site. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("ar-SA-u-ca-gregory-nu-latn", { dateStyle: "medium", timeStyle: "short" });
}
