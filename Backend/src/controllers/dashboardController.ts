/** Dashboard: summary numbers, the email log and attendance. */
import type { Request, Response } from "express";
import { staffOf } from "../middleware/requireStaff.js";
import { AuditLog } from "../models/AuditLog.js";
import { attendance, dashboardStats, emailLog } from "../services/queries.js";
import { filterQuery, pageQuery, parse } from "./params.js";

export async function stats(_req: Request, res: Response) {
  res.json(await dashboardStats());
}

export async function emails(req: Request, res: Response) {
  const query = parse(pageQuery, req.query, res);
  if (query) res.json(await emailLog(query));
}

export async function attendees(req: Request, res: Response) {
  const query = parse(filterQuery, req.query, res);
  if (query) res.json({ items: await attendance(query) });
}

/** The Excel file is built in the browser; this records who downloaded the list. */
export async function recordExport(_req: Request, res: Response) {
  await AuditLog.create({ actor: staffOf(res)._id, action: "export" });
  res.status(204).end();
}
