import { describe, expect, it } from "vitest";
import { Registration } from "../src/models/Registration.js";
import { User } from "../src/models/User.js";

const valid = {
  ref: "MDN-GST-7K4Q9XPB",
  category: "guests",
  values: { fullName: " سارة العتيبي ", email: "Sara@Example.com", mobile: "+966501234567" },
};

const check = (data: object) => new Registration(data).validate();

describe("Registration model", () => {
  it("starts pending, trims text and lowercases the email", async () => {
    const doc = new Registration(valid);
    await expect(doc.validate()).resolves.toBeUndefined();
    expect(doc.status).toBe("pending");
    expect(doc.toObject().values).toMatchObject({ email: "sara@example.com", fullName: "سارة العتيبي" });
    expect(doc.emails).toHaveLength(0);
  });
  it.each([
    ["a bad reference", { ref: "123" }],
    ["an unknown category", { category: "vip" }],
    ["an unknown status", { status: "done" }],
    ["a missing name", { values: { email: "a@b.com", mobile: "+966501234567" } }],
  ])("rejects %s", async (_name, change) => {
    await expect(check({ ...valid, ...change })).rejects.toThrow();
  });
  it("rejects fields that are not part of any form", async () => {
    await expect(async () => check({ ...valid, isAdmin: true })).rejects.toThrow();
    await expect(async () => check({ ...valid, values: { ...valid.values, isAdmin: "yes" } })).rejects.toThrow();
  });
  it("declares a unique reference and one active registration per email and category", () => {
    const indexes = Registration.schema.indexes();
    expect(indexes).toContainEqual([{ ref: 1 }, expect.objectContaining({ unique: true })]);
    expect(indexes).toContainEqual([
      { category: 1, "values.email": 1 },
      expect.objectContaining({ unique: true, partialFilterExpression: { status: { $in: ["pending", "approved"] } } }),
    ]);
  });
});

describe("User model", () => {
  it("hides the password hash by default and limits roles", async () => {
    expect(User.schema.path("passwordHash").options.select).toBe(false);
    await expect(new User({ email: "a@b.com", name: "A", passwordHash: "x", role: "root" }).validate()).rejects.toThrow();
  });
});
