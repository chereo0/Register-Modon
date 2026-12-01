import type { Types } from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { loadEnv } from "../src/config/env.js";
import { connectDb, disconnectDb, isDbReady } from "../src/db.js";
import { AuditLog } from "../src/models/AuditLog.js";
import { Session } from "../src/models/Session.js";
import { User } from "../src/models/User.js";
import { hashPassword, verifyPassword } from "../src/services/passwords.js";
import { clearSessionCache } from "../src/services/sessions.js";

describe("passwords", () => {
  it("stores a salted hash that only the right password matches", async () => {
    const [a, b] = await Promise.all([hashPassword("correct horse"), hashPassword("correct horse")]);
    expect(a).not.toBe(b);
    expect(a).not.toContain("correct horse");
    expect(await verifyPassword("correct horse", a)).toBe(true);
    expect(await verifyPassword("wrong horse", a)).toBe(false);
    expect(await verifyPassword("correct horse", "plain")).toBe(false);
  });
});

describe("sign-in requests", () => {
  const app = createApp({ isDbReady: () => true });
  it("refuses writes from another website", async () => {
    const res = await request(app).post("/api/auth/login").set("Origin", "https://evil.example").send({});
    expect(res.status).toBe(403);
  });
  it("asks for both fields and ignores query objects", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: { $ne: null }, password: "x" });
    expect(res.status).toBe(400);
  });
  it("is not signed in without a valid cookie", async () => {
    expect((await request(app).get("/api/auth/me")).status).toBe(401);
    expect((await request(app).get("/api/auth/me").set("Cookie", "modon_session=abc")).status).toBe(401);
  });
});

// Uses the separate test database, like database.test.ts. Run with: npm run test:db
describe.runIf(process.env.RUN_DB_TESTS === "1")("sign-in with MongoDB", () => {
  const app = createApp({ isDbReady, limits: { login: 3 } });
  const email = `staff-${Date.now()}@test.invalid`;
  const password = `pw-${Math.random().toString(36).slice(2)}-Test`;
  let userId: Types.ObjectId;

  beforeAll(async () => {
    const url = new URL(loadEnv().MONGODB_URI);
    url.pathname = "/modon_award_test";
    await connectDb(url.toString(), { autoIndex: false });
    await User.createIndexes();
    await Session.createIndexes();
    userId = (await User.create({ email, name: "Test", role: "admin", passwordHash: await hashPassword(password) }))._id;
  }, 30_000);

  afterAll(async () => {
    if (isDbReady() && User.db.name === "modon_award_test") {
      await Promise.all([Session.deleteMany({ user: userId }), AuditLog.deleteMany({ actor: userId }), User.deleteOne({ _id: userId })]);
    }
    await disconnectDb();
  });

  it("signs in, recognises the cookie, and signs out", async () => {
    const login = await request(app).post("/api/auth/login").send({ email: email.toUpperCase(), password });
    expect(login.status).toBe(200);
    expect(login.body).toEqual({ email, name: "Test", role: "admin" });
    const cookie = String(login.headers["set-cookie"]?.[1] ?? login.headers["set-cookie"]?.[0]);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    const token = cookie.split(";")[0]!;
    expect((await Session.findOne({ user: userId }).lean())?.tokenHash).not.toContain(token.split("=")[1]);

    expect((await request(app).get("/api/auth/me").set("Cookie", token)).body.email).toBe(email);
    expect((await request(app).post("/api/auth/logout").set("Cookie", token)).status).toBe(204);
    expect((await request(app).get("/api/auth/me").set("Cookie", token)).status).toBe(401);
  });

  it("rejects expired sessions and disabled accounts", async () => {
    const login = await request(app).post("/api/auth/login").send({ email, password });
    const token = String(login.headers["set-cookie"]).match(/modon_session=[A-Za-z0-9_-]{43}/)![0];
    await User.updateOne({ _id: userId }, { active: false });
    clearSessionCache(); // the server remembers a signed-in user for a few seconds
    expect((await request(app).get("/api/auth/me").set("Cookie", token)).status).toBe(401);
    await User.updateOne({ _id: userId }, { active: true });
    await Session.updateMany({ user: userId }, { expiresAt: new Date(Date.now() - 1000) });
    clearSessionCache();
    expect((await request(app).get("/api/auth/me").set("Cookie", token)).status).toBe(401);
  });

  it("gives one answer for a wrong password or unknown email, then limits attempts", async () => {
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push((await request(app).post("/api/auth/login").send({ email, password: "nope" })).status);
    expect(statuses).toEqual([401, 401, 401, 429]);
    const unknown = await request(app).post("/api/auth/login").send({ email: "no@test.invalid", password: "nope" });
    expect(unknown.status).toBe(401);
  });
});
