/**
 * Real database tests. They use a separate database, modon_award_test, on the cluster in .env
 * and remove only the records they create. Run with: npm run test:db
 */
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { loadEnv } from "../src/config/env.js";
import { connectDb, disconnectDb, isDbReady } from "../src/db.js";
import { Registration } from "../src/models/Registration.js";

const enabled = process.env.RUN_DB_TESTS === "1";
const TEST_DB = "modon_award_test";
const domain = `${Date.now()}.test.invalid`;
const mine = { "values.email": { $regex: `@${domain.replaceAll(".", "\\.")}$` } };

const body = (name: string, category = "guests") => ({
  category,
  values: { fullName: "زائر تجريبي", email: `${name}@${domain}`, mobile: "0501234567", organization: "جهة", jobTitle: "مدير" },
});

describe.runIf(enabled)("registrations in MongoDB", () => {
  const app = createApp({ isDbReady });

  beforeAll(async () => {
    const url = new URL(loadEnv().MONGODB_URI);
    url.pathname = `/${TEST_DB}`;
    await connectDb(url.toString(), { autoIndex: false });
    await Registration.createIndexes();
  }, 30_000);

  afterAll(async () => {
    if (isDbReady() && Registration.db.name === TEST_DB) await Registration.deleteMany(mine);
    await disconnectDb();
  });

  it("saves a pending registration and returns only public fields", async () => {
    const created = await request(app).post("/api/registrations").send(body("a"));
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ status: "pending", category: "guests", values: { fullName: "زائر تجريبي" } });
    expect(Object.keys(created.body.values)).toEqual(["fullName"]);

    const stored = await Registration.findOne({ ref: created.body.id }).lean();
    expect(stored?.values.mobile).toBe("+966501234567");

    const found = await request(app).get(`/api/registrations/${created.body.id.toLowerCase()}`);
    expect(found.body).toEqual(created.body);
    expect(JSON.stringify(found.body)).not.toContain(domain);
  });

  it("allows one active registration per email and category", async () => {
    const [first, second] = await Promise.all([
      request(app).post("/api/registrations").send(body("b")),
      request(app).post("/api/registrations").send(body("B")),
    ]);
    expect([first.status, second.status].sort()).toEqual([201, 409]);
    expect((await request(app).post("/api/registrations").send(body("b", "media"))).status).toBe(201);
  });

  it("lets a declined person apply again, and shows the reason", async () => {
    const first = await request(app).post("/api/registrations").send(body("c"));
    await Registration.updateOne({ ref: first.body.id }, { status: "rejected", declineReason: "الطلب مكرر" });
    expect((await request(app).get(`/api/registrations/${first.body.id}`)).body.declineReason).toBe("الطلب مكرر");
    expect((await request(app).post("/api/registrations").send(body("c"))).status).toBe(201);
  });

  it("gives the staff reply only on the request's own category", async () => {
    const created = await request(app).post("/api/registrations").send(body("reply", "media"));
    const path = (category: string) => `/api/categories/${category}/replies/${created.body.id.toLowerCase()}`;
    const waiting = await request(app).get(path("media"));
    expect(waiting.body).toEqual(created.body);
    await Registration.updateOne({ ref: created.body.id }, { status: "rejected", declineReason: "الطلب مكرر", decidedAt: new Date() });
    const answered = await request(app).get(path("media"));
    expect(answered.body).toMatchObject({ status: "rejected", declineReason: "الطلب مكرر" });
    expect(answered.body.decidedAt).toBeTruthy();
    expect(JSON.stringify(answered.body)).not.toContain(domain);
    expect((await request(app).get(path("guests"))).status).toBe(404);
  });

  it("answers 404 to an unknown reference", async () => {
    expect((await request(app).get("/api/registrations/MDN-GST-AAAAAAAA")).status).toBe(404);
  });
});
