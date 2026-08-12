import { describe, expect, it } from "vitest";
import {
  TEXT_STACK_SAFETY_MARGIN_PERCENT,
  getEffectiveSubheadlineYPercent,
} from "./text-stacking";

describe("getEffectiveSubheadlineYPercent", () => {
  it("keeps the configured position when the headline is short enough to clear it", () => {
    const result = getEffectiveSubheadlineYPercent(10, 4, 18);
    expect(result).toBe(18);
  });

  it("pushes the subheadline down when the headline would overlap it", () => {
    const result = getEffectiveSubheadlineYPercent(10, 15, 18);
    expect(result).toBe(10 + 15 + TEXT_STACK_SAFETY_MARGIN_PERCENT);
  });

  it("respects a custom safety margin", () => {
    const result = getEffectiveSubheadlineYPercent(10, 15, 18, 5);
    expect(result).toBe(10 + 15 + 5);
  });

  it("handles a zero-height headline", () => {
    const result = getEffectiveSubheadlineYPercent(10, 0, 18);
    expect(result).toBe(18);
  });

  it("never moves the subheadline above its configured position", () => {
    const result = getEffectiveSubheadlineYPercent(0, 0, 5);
    expect(result).toBe(5);
  });
});
