import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as registrations from "../controllers/registrationController.js";
import { noStore } from "../middleware/noStore.js";

/** Requests allowed per minute and per client address. */
export interface RateLimits {
  submit: number;
  lookup: number;
}

// Generous on purpose: behind the Next.js rewrite, visitors can share one address.
const DEFAULT_LIMITS: RateLimits = { submit: 60, lookup: 240 };

const limiter = (limit: number) =>
  rateLimit({
    windowMs: 60_000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "محاولات كثيرة. انتظر دقيقة ثم حاول مرة أخرى." },
    // Forwarded headers are handled by the "trust proxy" setting; don't warn about them.
    validate: { xForwardedForHeader: false },
  });

export function registrationsRouter(limits: Partial<RateLimits> = {}) {
  const { submit, lookup } = { ...DEFAULT_LIMITS, ...limits };
  const router = Router();
  router.use(noStore);

  router.post("/", limiter(submit), registrations.submit);
  router.get("/:ref", limiter(lookup), registrations.lookup);

  return router;
}

/** GET /api/categories/:category/replies/:ref, limited like the other lookup. */
export function repliesRouter(limits: Partial<RateLimits> = {}) {
  const router = Router();
  router.use(noStore);
  router.get("/:category/replies/:ref", limiter(limits.lookup ?? DEFAULT_LIMITS.lookup), registrations.reply);
  return router;
}
