import { describe, expect, it } from "vitest";
import {
  CENTER_SNAP_THRESHOLD_PERCENT,
  getVisualCenterPercent,
  isAtCenterPercent,
  snapToCenterPercent,
} from "./alignment-guides";

describe("getVisualCenterPercent", () => {
  it("returns the value unchanged for center-anchored elements", () => {
    expect(getVisualCenterPercent(48, 20, "center")).toBe(48);
  });

  it("adds half the size for start-anchored elements", () => {
    expect(getVisualCenterPercent(40, 20, "start")).toBe(50);
  });
});

describe("isAtCenterPercent", () => {
  it("is true exactly at 50", () => {
    expect(isAtCenterPercent(50)).toBe(true);
  });

  it("is true at the threshold boundary", () => {
    expect(isAtCenterPercent(50 + CENTER_SNAP_THRESHOLD_PERCENT)).toBe(true);
    expect(isAtCenterPercent(50 - CENTER_SNAP_THRESHOLD_PERCENT)).toBe(true);
  });

  it("is false just outside the threshold", () => {
    expect(isAtCenterPercent(50 + CENTER_SNAP_THRESHOLD_PERCENT + 0.01)).toBe(false);
    expect(isAtCenterPercent(50 - CENTER_SNAP_THRESHOLD_PERCENT - 0.01)).toBe(false);
  });
});

describe("snapToCenterPercent", () => {
  it("snaps a center-anchored value to exactly 50 when within threshold", () => {
    expect(snapToCenterPercent(50.5, 0, "center")).toBe(50);
    expect(snapToCenterPercent(49.5, 0, "center")).toBe(50);
  });

  it("leaves a center-anchored value untouched when outside threshold", () => {
    expect(snapToCenterPercent(45, 0, "center")).toBe(45);
  });

  it("snaps a start-anchored value so its visual center lands on 50", () => {
    // height 20%, visual center = value + 10; value=39.5 -> center=49.5 (within threshold)
    expect(snapToCenterPercent(39.5, 20, "start")).toBe(40);
  });

  it("leaves a start-anchored value untouched when its visual center is outside threshold", () => {
    expect(snapToCenterPercent(10, 20, "start")).toBe(10);
  });
});
