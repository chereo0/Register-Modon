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
    // also this site's own public address: when the website sits on another host (Vercel in front of Render),
    // the forwarded host may not be passed on
    const site = process.env.PUBLIC_SITE_URL?.replace(/\/+$/, "");
    if (!URL.canParse(origin) || (new URL(origin).host !== host && origin !== site)) {
      res.status(403).json({ error: "طلب غير مسموح" });
      return;
    }
  }
  next();
};
