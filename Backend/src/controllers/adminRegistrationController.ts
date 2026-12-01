/** Dashboard: browsing requests and deciding on them. */
import type { Request, Response } from "express";
import { staffOf } from "../middleware/requireStaff.js";
import { AuditLog } from "../models/AuditLog.js";
import { approve, decline, resend, type DecisionResult } from "../services/decisions.js";
import { deliver } from "../services/mailer.js";
import { findForAdmin, listRegistrations } from "../services/queries.js";
import { toAdmin } from "../services/serializers.js";
import { declineBody, listQuery, parse, refParam } from "./params.js";

export async function list(req: Request, res: Response) {
  const query = parse(listQuery, req.query, res);
  if (query) res.json(await listRegistrations(query));
}

export async function show(req: Request, res: Response) {
  const ref = refParam(req, res);
  if (!ref) return;
  const doc = await findForAdmin(ref);
  if (!doc) {
    res.status(404).json({ error: "لم يتم العثور على طلب بهذا الرقم." });
    return;
  }
  res.json(toAdmin(doc));
}

const FAILURES = {
  missing: [404, "لم يتم العثور على طلب بهذا الرقم."],
  state: [409, "لا يمكن تنفيذ هذا الإجراء على الطلب في حالته الحالية. حدّث الصفحة."],
  duplicate: [409, "يوجد طلب آخر نشط بنفس البريد في هذه الفئة."],
} as const;

async function answer(res: Response, action: "approve" | "decline" | "resend", ref: string, result: DecisionResult) {
  if (!result.ok) {
    const [status, error] = FAILURES[result.reason];
    res.status(status).json({ error });
    return;
  }
  await AuditLog.create({ actor: staffOf(res)._id, action, registrationRef: ref });
  res.json(toAdmin(result.doc));
  // after the answer: the dashboard does not wait for the mail server
  void deliver(ref).catch((error: unknown) => console.error("Email delivery error:", error instanceof Error ? error.message : error));
}

export async function approveOne(req: Request, res: Response) {
  const ref = refParam(req, res);
  if (ref) await answer(res, "approve", ref, await approve(ref, staffOf(res)._id));
}

export async function declineOne(req: Request, res: Response) {
  const ref = refParam(req, res);
  if (!ref) return;
  const body = parse(declineBody, req.body, res);
  if (body) await answer(res, "decline", ref, await decline(ref, body.reason, staffOf(res)._id));
}

export async function resendOne(req: Request, res: Response) {
  const ref = refParam(req, res);
  if (ref) await answer(res, "resend", ref, await resend(ref));
}
