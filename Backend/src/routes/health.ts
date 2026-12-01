import { Router } from "express";

export function healthRouter(isDbReady: () => boolean) {
  const router = Router();
  router.get("/", (_req, res) => {
    const ready = isDbReady();
    res
      .status(ready ? 200 : 503)
      .set("Cache-Control", "no-store")
      .json({ status: ready ? "ok" : "unavailable", database: ready ? "connected" : "disconnected" });
  });
  return router;
}
