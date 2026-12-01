import type { RequestHandler, Response } from "express";
import type { Types } from "mongoose";
import type { Role } from "../models/User.js";
import { currentUser } from "../services/sessions.js";

export interface Staff {
  _id: Types.ObjectId;
  email: string;
  name: string;
  role: Role;
}

/** Lets only signed-in staff with one of these roles through. */
export function requireStaff(...roles: Role[]): RequestHandler {
  return async (req, res, next) => {
    const user = await currentUser(req);
    if (!user) {
      res.status(401).json({ error: "يلزم تسجيل الدخول." });
      return;
    }
    if (!roles.includes(user.role)) {
      res.status(403).json({ error: "ليست لديك صلاحية لهذا الإجراء." });
      return;
    }
    res.locals.staff = user satisfies Staff;
    next();
  };
}

export const staffOf = (res: Response) => res.locals.staff as Staff;
