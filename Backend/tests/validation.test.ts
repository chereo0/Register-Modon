import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { generateRef, REF_RE } from "../src/services/registrations.js";
import { validateRegistration } from "../src/services/validation.js";

const person = {
  fullName: " سارة العتيبي ",
  email: "Sara@Example.com",
  mobile: "٠٥٠ ١٢٣ ٤٥٦٧",
  organization: "مصنع الرياض",
  jobTitle: "مدير",
};
const body = (values: object = {}, category = "guests") => ({ category, values: { ...person, ...values } });

describe("validateRegistration", () => {
  it("cleans the values and normalises the mobile and email", () => {
    expect(validateRegistration(body({ invitationCode: "" }))).toEqual({
      ok: true,
      data: {
        category: "guests",
        values: {
          fullName: "سارة العتيبي",
          email: "sara@example.com",
          mobile: "+966501234567",
          organization: "مصنع الرياض",
          jobTitle: "مدير",
        },
      },
    });
  });

  it.each([
    ["fullName", ""],
    ["fullName", "س"],
    ["fullName", "a".repeat(81)],
    ["email", "not-an-email"],
    ["mobile", "12345"],
    ["organization", { $ne: null }],
  ])("rejects a bad %s", (field, value) => {
    const result = validateRegistration(body({ [field]: value }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.fields)).toEqual([field]);
  });

  it.each([undefined, [], "x", { category: "vip", values: person }, { category: "guests" }])("rejects the body %j", (b) => {
    expect(validateRegistration(b).ok).toBe(false);
  });

  it("rejects fields that no form has, including ones that try to set the status", () => {
    expect(validateRegistration(body({ status: "approved" })).ok).toBe(false);
    expect(validateRegistration(body({ constructor: "x" })).ok).toBe(false);
  });

  it("drops category fields while the details step is off", () => {
    const result = validateRegistration(body({ invitationCode: "INV-1" }), false);
    expect(result.ok && "invitationCode" in result.data.values).toBe(false);
  });

  it("requires them, and sets the session label, when the step is on", () => {
    expect(validateRegistration(body({}, "nominees"), true).ok).toBe(false);
    const result = validateRegistration(
      body({ session: "morning", nominationCategory: "core-industries", nominationRef: "NOM-1", facilityName: "مصنع" }, "nominees"),
      true,
    );
    expect(result.ok && result.data.sessionLabel).toContain("الفترة الصباحية");
  });
});

describe("references and request checks", () => {
  it("makes short invitation codes (repeats are possible; saving retries them)", () => {
    const refs = Array.from({ length: 500 }, () => generateRef());
    expect(refs.every((r) => REF_RE.test(r) && /^[A-Z]{2}\d{2}$/.test(r))).toBe(true);
    expect(REF_RE.test("MDN-GST-7K4Q9XPB")).toBe(true); // registrations made before the short codes
  });

  it("answers 400 with field messages without touching the database", async () => {
    const res = await request(createApp({ isDbReady: () => true })).post("/api/registrations").send(body({ email: "x" }));
    expect(res.status).toBe(400);
    expect(res.body.fields).toHaveProperty("email");
  });

  it("answers 404 to a malformed reference", async () => {
    const res = await request(createApp({ isDbReady: () => true })).get("/api/registrations/abc");
    expect(res.status).toBe(404);
  });

  it("answers 404 to an unknown category or a malformed code without a database", async () => {
    const app = createApp({ isDbReady: () => true });
    expect((await request(app).get("/api/categories/vip/replies/MDN-GST-AAAAAAAA")).status).toBe(404);
    expect((await request(app).get("/api/categories/guests/replies/abc")).status).toBe(404);
  });

  it("limits repeated requests", async () => {
    const app = createApp({ isDbReady: () => true, limits: { lookup: 2 } });
    const statuses = [];
    for (let i = 0; i < 3; i++) statuses.push((await request(app).get("/api/registrations/abc")).status);
    expect(statuses).toEqual([404, 404, 429]);
  });
});
