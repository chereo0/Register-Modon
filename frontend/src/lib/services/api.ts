/** Calls to the backend (through the /api rewrite) with Arabic error messages. */
export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

const OFFLINE = "تعذر الاتصال بالخادم. تحقق من تشغيله ثم حاول مرة أخرى.";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function callApi(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${API_BASE}${path}`, { cache: "no-store", ...init, signal: AbortSignal.timeout(20_000) });
  } catch {
    throw new ApiError(OFFLINE, 0);
  }
}

/** The server's message (with the first field problem, if any). */
export async function toError(res: Response): Promise<ApiError> {
  try {
    const body = (await res.json()) as { error?: string; fields?: Record<string, string> };
    const detail = body.fields ? Object.values(body.fields)[0] : undefined;
    if (body.error) return new ApiError([body.error, detail].filter(Boolean).join(" "), res.status);
  } catch {}
  return new ApiError(OFFLINE, res.status);
}

/**
 * A staff request. When the session has ended, the browser goes to the sign-in page and returns
 * to the current one afterwards.
 */
export async function staffRequest<T>(path: string, body?: unknown, method = "GET"): Promise<T> {
  const res = await callApi(path, {
    method,
    ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  // a full reload on purpose: it drops every staff page the router has kept
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  if (res.status === 401) window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
  if (!res.ok) throw await toError(res);
  return (res.status === 204 ? undefined : await res.json()) as T;
}
