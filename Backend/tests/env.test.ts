import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/config/env.js";
import { describeDbError } from "../src/db.js";

const uri = "mongodb+srv://user:s3cret@cluster.example.net/modon_award?retryWrites=true";

describe("parseEnv", () => {
  it("applies defaults", () => {
    expect(parseEnv({ MONGODB_URI: uri })).toMatchObject({
      PORT: 4000,
      HOST: "127.0.0.1",
      PUBLIC_SITE_URL: "http://localhost:3000",
    });
  });
  it.each([
    ["missing", undefined, /is required/],
    ["wrong-scheme", "https://example.com/db", /must start with/],
    ["placeholder", "mongodb+srv://<username>:<password>@host/modon_award", /placeholders/],
    ["database-less", "mongodb+srv://user:s3cret@cluster.example.net/?retryWrites=true", /database name/],
  ])("rejects a %s connection string", (_name, value, message) => {
    expect(() => parseEnv({ MONGODB_URI: value })).toThrow(message);
  });
  it("never prints the value it rejects", () => {
    let text = "";
    try {
      parseEnv({ MONGODB_URI: "postgres://user:s3cret@host/db" });
    } catch (error) {
      text = (error as Error).message;
    }
    expect(text).toContain("MONGODB_URI");
    expect(text).not.toContain("s3cret");
  });
  it("hides credentials in database errors", () => {
    expect(describeDbError(new Error(`failed for ${uri}`))).not.toContain("s3cret");
  });
});
