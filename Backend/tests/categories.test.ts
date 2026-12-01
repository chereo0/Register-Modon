import { describe, expect, it } from "vitest";
import { categories } from "../../frontend/src/config/categories";
import { FEATURES } from "../../frontend/src/config/features";
import { CATEGORIES, CATEGORY_IDS, DETAILS_STEP, type FieldRule } from "../src/config/categories.js";

describe("categories match the frontend form", () => {
  it("has the same categories and details-step switch", () => {
    expect(Object.keys(categories).sort()).toEqual([...CATEGORY_IDS].sort());
    expect(DETAILS_STEP).toBe(FEATURES.detailsStep);
  });

  it.each(CATEGORY_IDS)("%s: same code and field rules", (id) => {
    const front = Object.fromEntries(
      categories[id].fields.map((f) => {
        const rule: FieldRule = { required: f.required, step: f.step };
        if (f.maxLength) rule.maxLength = f.maxLength;
        if (f.options) rule.options = f.options.map((o) => o.value);
        if (f.sensitive) rule.sensitive = true;
        if (f.isSession) rule.sessionLabels = Object.fromEntries((f.options ?? []).map((o) => [o.value, o.label]));
        return [f.name, rule];
      }),
    );
    expect(CATEGORIES[id].code).toBe(categories[id].code);
    expect(CATEGORIES[id].fields).toEqual(front);
  });
});
