/**
 * Text Stacking
 *
 * Shared math for keeping a subheadline from overlapping a headline
 * that wraps taller than expected. Used identically by the live DOM
 * preview and the canvas exporter so the two render paths can't drift.
 */

export const TEXT_STACK_SAFETY_MARGIN_PERCENT = 2;

/**
 * Returns the subheadline's effective Y position (percent of card height).
 *
 * Never moves the subheadline above its configured position — only pushes
 * it down when the headline's actual rendered height would otherwise
 * overlap it.
 */
export function getEffectiveSubheadlineYPercent(
  headlineYPercent: number,
  headlineHeightPercent: number,
  subheadlineYPercent: number,
  safetyMarginPercent: number = TEXT_STACK_SAFETY_MARGIN_PERCENT,
): number {
  const minSubheadlineYPercent =
    headlineYPercent + headlineHeightPercent + safetyMarginPercent;
  return Math.max(subheadlineYPercent, minSubheadlineYPercent);
}
