/** Public: what a visitor can do without signing in. */
import type { Request, Response } from "express";
import { CATEGORY_IDS } from "../config/categories.js";
import { createRegistration, DuplicateRegistrationError, findByRef, toPublic } from "../services/registrations.js";
import { validateRegistration } from "../services/validation.js";
import { refParam } from "./params.js";

export async function submit(req: Request, res: Response) {
  const result = validateRegistration(req.body);
  if (!result.ok) {
    res.status(400).json({ error: "تحقق من البيانات المدخلة.", fields: result.fields });
    return;
  }
  try {
    res.status(201).json(toPublic(await createRegistration(result.data)));
  } catch (error) {
    if (!(error instanceof DuplicateRegistrationError)) throw error;
    res.status(409).json({
      error: "يوجد طلب تسجيل بهذا البريد الإلكتروني في هذه الفئة. تابع حالته برقم المرجع أو تواصل مع فريق التنظيم.",
    });
  }
}

export async function lookup(req: Request, res: Response) {
  const ref = refParam(req, res);
  if (!ref) return;
  const doc = await findByRef(ref);
  if (!doc) {
    res.status(404).json({ error: "لم يتم العثور على طلب بهذا الرقم." });
    return;
  }
  res.json(toPublic(doc));
}

/**
 * The staff's answer to a request, looked up from a category's own page with the reference code.
 * A code from another category is treated as unknown.
 */
export async function reply(req: Request, res: Response) {
  const category = CATEGORY_IDS.find((id) => id === req.params.category);
  if (!category) {
    res.status(404).json({ error: "فئة غير معروفة." });
    return;
  }
  const ref = refParam(req, res);
  if (!ref) return;
  const doc = await findByRef(ref);
  if (!doc || doc.category !== category) {
    res.status(404).json({ error: "لم يتم العثور على طلب بهذا الرقم في هذه الفئة." });
    return;
  }
  res.json(toPublic(doc));
}
