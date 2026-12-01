import { Router } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import * as auth from "../controllers/authController.js";
import { noStore } from "../middleware/noStore.js";
import { sameOrigin } from "../middleware/sameOrigin.js";

export function authRouter(attempts = 10) {
  const router = Router();
  router.use(noStore);

  // Failed sign-ins only, counted per address and email.
  const limiter = rateLimit({
    windowMs: 10 * 60_000,
    limit: attempts,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip ?? "")}|${String(req.body?.email ?? "").toLowerCase().slice(0, 120)}`,
    message: { error: "محاولات كثيرة. انتظر عشر دقائق ثم حاول مرة أخرى." },
    validate: { xForwardedForHeader: false },
  });

  router.post("/login", sameOrigin, limiter, auth.login);
  router.get("/me", auth.me);
  router.post("/logout", sameOrigin, auth.logout);

  return router;
}
