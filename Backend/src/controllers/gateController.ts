/** Reception: look up a scanned code and let the visitor in. */
import type { Request, Response } from "express";
import { staffOf } from "../middleware/requireStaff.js";
import { AuditLog } from "../models/AuditLog.js";
import { checkIn, checkOut } from "../services/checkIn.js";
import { findForAdmin } from "../services/queries.js";
import { toGate } from "../services/serializers.js";
import { refParam } from "./params.js";

export async function lookup(req: Request, res: Response) {
  const ref = refParam(req, res);
  if (!ref) return;
  const doc = await findForAdmin(ref);
  if (!doc) {
    res.status(404).json({ error: "لم يتم العثور على طلب بهذا الرقم." });
    return;
  }
  res.json(toGate(doc));
}

export async function enter(req: Request, res: Response) {
  const ref = refParam(req, res);
  if (!ref) return;
  const { result, doc } = await checkIn(ref, staffOf(res)._id);
  if (result === "ok") await AuditLog.create({ actor: staffOf(res)._id, action: "check-in", registrationRef: ref });
  res.json({ result, ...(doc ? { registration: toGate(doc) } : {}) });
}

export async function leave(req: Request, res: Response) {
  const ref = refParam(req, res);
  if (!ref) return;
  const { result, doc } = await checkOut(ref, staffOf(res)._id);
  if (result === "ok") await AuditLog.create({ actor: staffOf(res)._id, action: "check-out", registrationRef: ref });
  res.json({ result, ...(doc ? { registration: toGate(doc) } : {}) });
}
