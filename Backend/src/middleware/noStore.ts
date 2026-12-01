import type { RequestHandler } from "express";

/** Personal data is never to be cached. */
export const noStore: RequestHandler = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};
