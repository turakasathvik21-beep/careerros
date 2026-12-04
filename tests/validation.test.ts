import { describe, expect, it } from "vitest";
import {
  clampHours,
  isSafeExternalUrl,
  safeJsonParse,
  sanitizeStringArray,
  sanitizeText,
} from "../server/validation";
import { buildAgentContext } from "../src/services/careerApi";
import { PRESET_STUDENT_JOURNEYS } from "../src/data/studentJourneys";

describe("Server & client validation helpers", () => {
  it("sanitizes control characters and enforces max length", () => {
    expect(sanitizeText("  Hello\u0000World\n ", 20)).toBe("Hello World");
    expect(sanitizeText("abcdef", 3)).toBe("abc");
    expect(sanitizeText(123, 10, "fallback")).toBe("fallback");
  });

  it("normalizes arrays and comma-separated strings", () => {
    expect(sanitizeStringArray(["React", "  ", "Python"], 5, 20)).toEqual([
      "React",
      "Python",
    ]);
    expect(sanitizeStringArray("Math, Design, , Robotics", 2, 20)).toEqual([
      "Math",
      "Design",
    ]);
  });

  it("clamps weekly study hours safely", () => {
    expect(clampHours(100, 2, 40, 10)).toBe(40);
    expect(clampHours(-5, 2, 40, 10)).toBe(2);
    expect(clampHours("not-a-number", 2, 40, 10)).toBe(10);
    expect(clampHours(12.5, 2, 40, 10)).toBe(12.5);
  });

  it("parses JSON safely with fallback", () => {
    expect(safeJsonParse('{"ok":true}', { ok: false })).toEqual({ ok: true });
    expect(safeJsonParse("not-json", { ok: false })).toEqual({ ok: false });
  });

  it("blocks unsafe URL schemes", () => {
    expect(isSafeExternalUrl("https://aim.gov.in/")).toBe(true);
    expect(isSafeExternalUrl("http://localhost:3000")).toBe(true);
    expect(isSafeExternalUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeExternalUrl("data:text/html,<h1>Hi</h1>")).toBe(false);
    expect(isSafeExternalUrl("not a url")).toBe(false);
  });

  it("builds accurate agent context from student workspace", () => {
    const aarav = PRESET_STUDENT_JOURNEYS[0];
    const ctx = buildAgentContext(aarav);
    expect(ctx.name).toBe("Aarav Sharma");
    expect(ctx.stage).toBe("Class 10 Graduate");
    expect(ctx.totalMilestonesCount).toBeGreaterThan(0);
    expect(ctx.nextPendingMilestones.length).toBeGreaterThan(0);
  });
});
