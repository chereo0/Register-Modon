/** Request input shared by the controllers. Anything not matching these shapes is refused. */
import type { Request, Response } from "express";
import { z } from "zod";
import { CATEGORY_IDS } from "../config/categories.js";
import { STATUSES } from "../models/Registration.js";
import { REF_RE } from "../services/registrations.js";

const blankToUndefined = (v: unknown) => (v === "" ? undefined : v);
const page = z.coerce.number().int().min(1).max(100_000).default(1);

export const filterQuery = z.object({
  category: z.preprocess(blankToUndefined, z.enum(CATEGORY_IDS).optional()),
  q: z.preprocess(blankToUndefined, z.string().trim().max(80).optional()),
});
export const listQuery = filterQuery.extend({
  status: z.preprocess(blankToUndefined, z.enum(STATUSES).optional()),
  page,
  limit: z.coerce.number().int().min(1).max(100).default(25),
});
export const pageQuery = z.object({ page, limit: z.coerce.number().int().min(1).max(100).default(25) });
export const declineBody = z.object({ reason: z.string().trim().min(3).max(200) });

/** Parses input, answering 400 itself when it is invalid. */
export function parse<T extends z.ZodType>(schema: T, input: unknown, res: Response): z.infer<T> | null {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  res.status(400).json({ error: "تحقق من البيانات المدخلة." });
  return null;
}

/** The reference from the address, or null after answering 404. */
export function refParam(req: Request, res: Response): string | null {
  const ref = String(req.params.ref).trim().toUpperCase();
  if (REF_RE.test(ref)) return ref;
  res.status(404).json({ error: "لم يتم العثور على طلب بهذا الرقم." });
  return null;
}
