import { Router } from "express";
import * as gate from "../controllers/gateController.js";
import { noStore } from "../middleware/noStore.js";
import { requireStaff } from "../middleware/requireStaff.js";
import { sameOrigin } from "../middleware/sameOrigin.js";

export function gateRouter() {
  const router = Router();
  router.use(noStore, sameOrigin, requireStaff("admin", "reception"));
  router.get("/:ref", gate.lookup);
  router.post("/:ref/check-in", gate.enter);
  router.post("/:ref/check-out", gate.leave);
  return router;
}
