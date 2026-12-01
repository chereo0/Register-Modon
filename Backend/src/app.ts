import express from "express";
import helmet from "helmet";
import { errorHandler, notFound } from "./middleware/errors.js";
import { adminRouter } from "./routes/admin.js";
import { authRouter } from "./routes/auth.js";
import { gateRouter } from "./routes/gate.js";
import { healthRouter } from "./routes/health.js";
import { registrationsRouter, repliesRouter, type RateLimits } from "./routes/registrations.js";

export interface AppDeps {
  isDbReady: () => boolean;
  trustProxy?: number;
  limits?: Partial<RateLimits> & { login?: number };
}

export function createApp(deps: AppDeps) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", deps.trustProxy ?? 0);
  app.use(helmet());
  app.use(express.json({ limit: "20kb" }));
  app.use("/api/health", healthRouter(deps.isDbReady));
  app.use("/api/categories", repliesRouter(deps.limits));
  app.use("/api/auth", authRouter(deps.limits?.login));
  app.use("/api/registrations", registrationsRouter(deps.limits));
  app.use("/api/admin", adminRouter());
  app.use("/api/gate", gateRouter());
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
