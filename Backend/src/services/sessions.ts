import { createHash, randomBytes } from "node:crypto";
import type { Request, Response } from "express";
import type { Types } from "mongoose";
import { Session } from "../models/Session.js";
import { User } from "../models/User.js";

export const SESSION_COOKIE = "modon_session";
const LIFETIME_MS = 8 * 60 * 60 * 1000;
const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

const sha256 = (token: string) => createHash("sha256").update(token).digest("hex");

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
});

export function readToken(req: Request): string | null {
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === SESSION_COOKIE && value && TOKEN_RE.test(value)) return value;
  }
  return null;
}

export async function startSession(res: Response, userId: Types.ObjectId): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  await Session.create({ tokenHash: sha256(token), user: userId, expiresAt: new Date(Date.now() + LIFETIME_MS) });
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: LIFETIME_MS });
}

async function lookup(tokenHash: string) {
  const session = await Session.findOne({ tokenHash, expiresAt: { $gt: new Date() } }).lean();
  return session ? User.findOne({ _id: session.user, active: true }).lean() : null;
}

// Each database call costs a network round trip (about 300 ms to Atlas), and every request used to make two.
// shortcut: a disabled account or a deleted session keeps working here for up to CACHE_MS on a running server
// (logout clears it at once); raise the strictness (or shorten CACHE_MS) if staff must be cut off instantly.
const CACHE_MS = 15_000;
const cache = new Map<string, { user: NonNullable<Awaited<ReturnType<typeof lookup>>>; until: number }>();
export const clearSessionCache = () => cache.clear();

/** The signed-in, still active staff member for this request, or null. */
export async function currentUser(req: Request) {
  const token = readToken(req);
  if (!token) return null;
  const hash = sha256(token);
  const hit = cache.get(hash);
  if (hit && hit.until > Date.now()) return hit.user;
  const user = await lookup(hash);
  if (user) {
    if (cache.size > 200) cache.clear();
    cache.set(hash, { user, until: Date.now() + CACHE_MS });
  } else cache.delete(hash);
  return user;
}

export async function endSession(req: Request, res: Response): Promise<void> {
  const token = readToken(req);
  if (token) {
    cache.delete(sha256(token));
    await Session.deleteOne({ tokenHash: sha256(token) });
  }
  res.clearCookie(SESSION_COOKIE, cookieOptions());
}
