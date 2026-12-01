import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

describe("app", () => {
  it("reports healthy when the database is connected", async () => {
    const res = await request(createApp({ isDbReady: () => true })).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", database: "connected" });
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });
  it("reports 503 without a database", async () => {
    const res = await request(createApp({ isDbReady: () => false })).get("/api/health");
    expect(res.status).toBe(503);
  });
  it("answers unknown paths and broken or oversized bodies without internal details", async () => {
    const app = createApp({ isDbReady: () => true });
    expect((await request(app).get("/nope")).status).toBe(404);
    const bad = await request(app).post("/api/health").set("Content-Type", "application/json").send("{oops");
    expect(bad.status).toBe(400);
    expect(Object.keys(bad.body)).toEqual(["error"]);
    const big = await request(app).post("/api/health").send({ x: "a".repeat(30_000) });
    expect(big.status).toBe(413);
  });
});
