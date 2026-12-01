import { describe, expect, it } from "vitest";
import { buildMessage } from "../src/services/mailer.js";

const doc = { ref: "MDN-GST-7K4Q9XPB", category: "guests" as const, values: { fullName: "<b>علي</b>" }, declineReason: "غير مكتمل" };

describe("buildMessage", () => {
  it("approved: has the reference, the ticket link and the QR, and escapes the name", () => {
    const m = buildMessage(doc, "approved", "https://x.sa");
    expect(m.html).toContain("cid:qr");
    expect(m.html).toContain("https://x.sa/ticket/MDN-GST-7K4Q9XPB");
    expect(m.html).not.toContain("<b>علي</b>");
    expect(m.text).toContain("MDN-GST-7K4Q9XPB");
  });
  it("declined: shows the reason and no QR", () => {
    const m = buildMessage(doc, "declined", "https://x.sa");
    expect(m.text).toContain("السبب: غير مكتمل");
    expect(m.html).not.toContain("cid:qr");
  });
});
