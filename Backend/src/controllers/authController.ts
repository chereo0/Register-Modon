import type { Request, Response } from "express";
import { z } from "zod";
import { AuditLog } from "../models/AuditLog.js";
import { User } from "../models/User.js";
import { hashPassword, verifyPassword } from "../services/passwords.js";
import { currentUser, endSession, startSession } from "../services/sessions.js";

const credentials = z.object({
  email: z.string().trim().toLowerCase().min(3).max(120),
  password: z.string().min(1).max(200),
});

const publicUser = (u: { email: string; name: string; role: string }) => ({ email: u.email, name: u.name, role: u.role });

// Checked when the email is unknown, so both cases take the same time.
const decoy = hashPassword("not-a-real-password");

export async function login(req: Request, res: Response) {
  const input = credentials.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ error: "أدخل البريد الإلكتروني وكلمة المرور." });
    return;
  }
  const user = await User.findOne({ email: input.data.email, active: true }).select("+passwordHash").lean();
  const matches = await verifyPassword(input.data.password, user?.passwordHash ?? (await decoy));
  if (!user || !matches) {
    res.status(401).json({ error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." });
    return;
  }
  await endSession(req, res);
  await startSession(res, user._id);
  await AuditLog.create({ actor: user._id, action: "login" });
  res.json(publicUser(user));
}

export async function me(req: Request, res: Response) {
  const user = await currentUser(req);
  if (!user) {
    res.status(401).json({ error: "يلزم تسجيل الدخول." });
    return;
  }
  res.json(publicUser(user));
}

export async function logout(req: Request, res: Response) {
  await endSession(req, res);
  res.status(204).end();
}
