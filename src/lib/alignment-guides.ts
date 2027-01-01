import type { SelectedElement } from "../types";

export const CENTER_SNAP_THRESHOLD_PERCENT = 1;

export type CenterAnchor = "center" | "start";

/**
 * Overlay images are positioned by their center (translate(-50%, -50%)),
 * but headline/subheadline/text/device boxes are positioned by their top edge
 * (top: y%, no translateY) — so "vertically centered" means different math
 * per type. X is center-anchored for all types.
 */
export const Y_ANCHOR_BY_ELEMENT_TYPE: Record<SelectedElement["type"], CenterAnchor> = {
  headline: "start",
  subheadline: "start",
  text: "start",
  image: "center",
  device: "start",
};

export function getVisualCenterPercent(
  valuePercent: number,
  sizePercent: number,
  anchor: CenterAnchor,
): number {
  return anchor === "center" ? valuePercent : valuePercent + sizePercent / 2;
}

export function isAtCenterPercent(
  visualCenterPercent: number,
  threshold: number = CENTER_SNAP_THRESHOLD_PERCENT,
): boolean {
  return Math.abs(visualCenterPercent - 50) <= threshold;
}

/**
 * Returns valuePercent unchanged unless it's within threshold of dead-center,
 * in which case it returns the value that puts the visual center at exactly 50%.
 * For "start"-anchored elements this is NOT 50 itself — it's 50 - sizePercent/2.
 */
export function snapToCenterPercent(
  valuePercent: number,
  sizePercent: number,
  anchor: CenterAnchor,
  threshold: number = CENTER_SNAP_THRESHOLD_PERCENT,
): number {
  const visualCenter = getVisualCenterPercent(valuePercent, sizePercent, anchor);
  if (!isAtCenterPercent(visualCenter, threshold)) return valuePercent;
  return anchor === "center" ? 50 : 50 - sizePercent / 2;
}
