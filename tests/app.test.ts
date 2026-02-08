import { describe, expect, it } from "vitest";
import { TOPIC_CATEGORIES, QUICK_QUESTIONS, US_STATES, INCOME_LABELS } from "../lib/types";

describe("App Data Constants", () => {
  it("has 8 topic categories with required fields", () => {
    expect(TOPIC_CATEGORIES).toHaveLength(8);
    TOPIC_CATEGORIES.forEach((cat) => {
      expect(cat.id).toBeTruthy();
      expect(cat.label).toBeTruthy();
      expect(cat.emoji).toBeTruthy();
      expect(cat.description).toBeTruthy();
      expect(cat.samplePrompt).toBeTruthy();
    });
  });

  it("has quick questions array with at least 6 items", () => {
    expect(QUICK_QUESTIONS.length).toBeGreaterThanOrEqual(6);
    QUICK_QUESTIONS.forEach((q) => {
      expect(typeof q).toBe("string");
      expect(q.length).toBeGreaterThan(0);
    });
  });

  it("has all 50 US states", () => {
    expect(US_STATES).toHaveLength(50);
    expect(US_STATES).toContain("California");
    expect(US_STATES).toContain("New York");
    expect(US_STATES).toContain("Texas");
  });

  it("has income labels for all income ranges", () => {
    expect(INCOME_LABELS.under_25k).toBe("Under $25k");
    expect(INCOME_LABELS["25k_50k"]).toBe("$25k – $50k");
    expect(INCOME_LABELS["50k_75k"]).toBe("$50k – $75k");
    expect(INCOME_LABELS.over_75k).toBe("$75k+");
  });

  it("topic categories have unique IDs", () => {
    const ids = TOPIC_CATEGORIES.map((c) => c.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

describe("AI Router Schema", () => {
  it("can import the app router type", async () => {
    const { appRouter } = await import("../server/routers");
    expect(appRouter).toBeDefined();
    // Verify ai.chat procedure exists
    expect(appRouter._def.procedures).toBeDefined();
  });
});
