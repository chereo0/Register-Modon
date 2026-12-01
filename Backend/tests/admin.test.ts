import type { Types } from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { loadEnv } from "../src/config/env.js";
import { connectDb, disconnectDb, isDbReady } from "../src/db.js";
import { AuditLog } from "../src/models/AuditLog.js";
import { Registration } from "../src/models/Registration.js";
import { Session } from "../src/models/Session.js";
import { User } from "../src/models/User.js";
import { hashPassword } from "../src/services/passwords.js";

describe("dashboard access", () => {
  const app = createApp({ isDbReady: () => true });
  it.each([
    ["get", "/api/admin/stats"],
    ["get", "/api/admin/registrations"],
    ["get", "/api/admin/registrations/MDN-GST-AAAAAAAA"],
    ["post", "/api/admin/registrations/MDN-GST-AAAAAAAA/approve"],
    ["post", "/api/admin/registrations/MDN-GST-AAAAAAAA/decline"],
    ["post", "/api/admin/registrations/MDN-GST-AAAAAAAA/resend"],
    ["get", "/api/admin/emails"],
    ["get", "/api/admin/attendance"],
    ["post", "/api/admin/attendance/export"],
    ["get", "/api/gate/MDN-GST-AAAAAAAA"],
    ["post", "/api/gate/MDN-GST-AAAAAAAA/check-in"],
    ["post", "/api/gate/MDN-GST-AAAAAAAA/check-out"],
  ] as const)("%s %s needs a sign-in", async (method, path) => {
    expect((await request(app)[method](path)).status).toBe(401);
  });
});

// Each test makes several round trips to the online database.
describe.runIf(process.env.RUN_DB_TESTS === "1")("dashboard with MongoDB", { timeout: 40_000 }, () => {
  const app = createApp({ isDbReady });
  const domain = `${Date.now()}.admin.test.invalid`;
  const mine = { "values.email": { $regex: `@${domain.replaceAll(".", "\\.")}$` } };
  const password = `pw-${Math.random().toString(36).slice(2)}-Test`;
  const staff: Types.ObjectId[] = [];
  let admin = "";
  let reception = "";

  async function signIn(role: "admin" | "reception") {
    const email = `${role}@${domain}`;
    staff.push((await User.create({ email, name: role, role, passwordHash: await hashPassword(password) }))._id);
    const res = await request(app).post("/api/auth/login").send({ email, password });
    return String(res.headers["set-cookie"]).match(/modon_session=[A-Za-z0-9_-]{43}/)![0];
  }
  const submit = async (name: string, category = "guests") =>
    (
      await request(app)
        .post("/api/registrations")
        .send({ category, values: { fullName: `زائر ${name}`, email: `${name}@${domain}`, mobile: "0501234567", organization: "جهة", jobTitle: "مدير" } })
    ).body.id as string;
  const get = (path: string, cookie = admin) => request(app).get(path).set("Cookie", cookie);
  const post = (path: string, cookie = admin) => request(app).post(path).set("Cookie", cookie);

  beforeAll(async () => {
    const url = new URL(loadEnv().MONGODB_URI);
    url.pathname = "/modon_award_test";
    await connectDb(url.toString(), { autoIndex: false });
    await Promise.all([Registration.createIndexes(), User.createIndexes(), Session.createIndexes()]);
    admin = await signIn("admin");
    reception = await signIn("reception");
  }, 40_000);

  afterAll(async () => {
    if (isDbReady() && Registration.db.name === "modon_award_test") {
      await Promise.all([
        Registration.deleteMany(mine),
        Session.deleteMany({ user: { $in: staff } }),
        AuditLog.deleteMany({ actor: { $in: staff } }),
        User.deleteMany({ _id: { $in: staff } }),
      ]);
    }
    await disconnectDb();
  });

  it("keeps reception out of the dashboard", async () => {
    expect((await get("/api/admin/stats", reception)).status).toBe(403);
  });

  it("lists, searches and counts registrations", async () => {
    const before = (await get("/api/admin/stats")).body;
    const ref = await submit("list-a");
    await submit("list-b", "media");
    const stats = (await get("/api/admin/stats")).body;
    expect(stats.total - before.total).toBe(2);
    expect(stats.byCategory.media.pending - before.byCategory.media.pending).toBe(1);

    const found = (await get(`/api/admin/registrations?q=${encodeURIComponent("list-a@" + domain)}`)).body;
    expect(found.items.map((r: { id: string }) => r.id)).toEqual([ref]);
    expect(found.counts).toMatchObject({ all: 1, pending: 1 });
    expect(found.items[0].values.mobile).toBe("+966501234567");

    const paged = (await get(`/api/admin/registrations?q=${domain}&limit=1&page=2&status=pending`)).body;
    expect(paged).toMatchObject({ total: 2, pages: 2, page: 2 });
    expect(paged.items).toHaveLength(1);
    expect((await get("/api/admin/registrations?q=.*&category=guests")).body.items).toEqual([]);
    expect((await get("/api/admin/registrations?status=deleted")).status).toBe(400);
    expect((await get(`/api/admin/registrations/${ref}`)).body.id).toBe(ref);
  });

  it("approves once, queues the email, and checks the visitor in once", async () => {
    const ref = await submit("flow");
    expect((await post(`/api/gate/${ref}/check-in`)).body.result).toBe("invalid");
    expect((await post(`/api/gate/${ref}/check-out`)).body.result).toBe("invalid");

    const both = await Promise.all([post(`/api/admin/registrations/${ref}/approve`), post(`/api/admin/registrations/${ref}/approve`)]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await Registration.findOne({ ref }).lean())?.emails).toHaveLength(1);

    const door = (await get(`/api/gate/${ref}`, reception)).body;
    expect(door.status).toBe("approved");
    expect(Object.keys(door.values).sort()).toEqual(["fullName", "jobTitle", "organization"]);

    expect((await post(`/api/gate/${ref}/check-out`, reception)).body.result).toBe("not-in"); // never came in
    const scans = await Promise.all([post(`/api/gate/${ref}/check-in`, reception), post(`/api/gate/${ref}/check-in`, reception)]);
    expect(scans.map((r) => r.body.result).sort()).toEqual(["already", "ok"]);
    expect((await post(`/api/admin/registrations/${ref}/decline`).send({ reason: "الطلب مكرر" })).status).toBe(409);

    const exits = await Promise.all([post(`/api/gate/${ref}/check-out`, reception), post(`/api/gate/${ref}/check-out`, reception)]);
    expect(exits.map((r) => r.body.result).sort()).toEqual(["already", "ok"]);

    const came = (await get(`/api/admin/attendance?q=${ref}`)).body.items;
    expect(came).toHaveLength(1);
    expect(came[0].checkedInAt).toBeTruthy();
    expect(came[0].checkedOutAt).toBeTruthy();
    expect((await post("/api/admin/attendance/export")).status).toBe(204);
  });

  it("declines with a reason, resends, and can approve afterwards", async () => {
    const ref = await submit("declined");
    expect((await post(`/api/admin/registrations/${ref}/resend`)).status).toBe(409);
    expect((await post(`/api/admin/registrations/${ref}/decline`).send({ reason: " " })).status).toBe(400);
    const declined = await post(`/api/admin/registrations/${ref}/decline`).send({ reason: "الطلب مكرر" });
    expect(declined.body).toMatchObject({ status: "rejected", declineReason: "الطلب مكرر" });
    expect((await request(app).get(`/api/registrations/${ref}`)).body.declineReason).toBe("الطلب مكرر");
    expect((await post(`/api/admin/registrations/${ref}/resend`)).status).toBe(200);

    const log = (await get("/api/admin/emails?limit=100")).body.items.filter((e: { registration: { id: string } }) => e.registration.id === ref);
    expect(log.map((e: { kind: string; state: string }) => [e.kind, e.state])).toEqual([["declined", "queued"], ["declined", "queued"]]);

    const approved = await post(`/api/admin/registrations/${ref}/approve`);
    expect(approved.body.status).toBe("approved");
    expect(approved.body.declineReason).toBeUndefined();
  });

  it("will not reactivate a request when the person has a newer one", async () => {
    const old = await submit("twice");
    await post(`/api/admin/registrations/${old}/decline`).send({ reason: "بيانات ناقصة" });
    await submit("twice");
    expect((await post(`/api/admin/registrations/${old}/approve`)).status).toBe(409);
  });

  it("records who did what, and refuses writes from other sites", async () => {
    const actions = await AuditLog.distinct("action", { actor: { $in: staff } });
    expect(actions).toEqual(expect.arrayContaining(["login", "approve", "decline", "resend", "check-in", "check-out", "export"]));
    const forged = await post("/api/admin/registrations/MDN-GST-AAAAAAAA/approve").set("Origin", "https://evil.example");
    expect(forged.status).toBe(403);
    expect((await post("/api/admin/registrations/MDN-GST-AAAAAAAA/approve")).status).toBe(404);
  });
});
