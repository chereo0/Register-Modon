import type { RequestHandler } from "express";

/**
 * Refuses writes sent by another website. A browser always states the page's origin; it must match the
 * address the request was made to (Next.js passes that on as X-Forwarded-Host).
 */
export const sameOrigin: RequestHandler = (req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    const forwarded = req.headers["x-forwarded-host"];
    const host = (Array.isArray(forwarded) ? forwarded[0] : forwarded) ?? req.headers.host;
    if (!URL.canParse(origin) || new URL(origin).host !== host) {
      res.status(403).json({ error: "طلب غير مسموح" });
      return;
    }
  }
  next();
};
