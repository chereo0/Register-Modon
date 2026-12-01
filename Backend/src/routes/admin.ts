import { Router } from "express";
import * as registrations from "../controllers/adminRegistrationController.js";
import * as dashboard from "../controllers/dashboardController.js";
import { noStore } from "../middleware/noStore.js";
import { requireStaff } from "../middleware/requireStaff.js";
import { sameOrigin } from "../middleware/sameOrigin.js";

/** Everything under /api/admin needs a signed-in administrator. */
export function adminRouter() {
  const router = Router();
  router.use(noStore, sameOrigin, requireStaff("admin"));

  router.get("/stats", dashboard.stats);
  router.get("/emails", dashboard.emails);
  router.get("/attendance", dashboard.attendees);
  router.post("/attendance/export", dashboard.recordExport);

  router.get("/registrations", registrations.list);
  router.get("/registrations/:ref", registrations.show);
  router.post("/registrations/:ref/approve", registrations.approveOne);
  router.post("/registrations/:ref/decline", registrations.declineOne);
  router.post("/registrations/:ref/resend", registrations.resendOne);

  return router;
}
