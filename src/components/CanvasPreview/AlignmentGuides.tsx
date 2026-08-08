/**
 * AlignmentGuides Component
 *
 * Center alignment guide lines shown while dragging an element,
 * indicating when it's horizontally and/or vertically centered.
 */

import { GUIDE_COLOR, Z_INDEX } from "./constants";

interface AlignmentGuidesProps {
  /** Show the vertical line (element is horizontally centered) */
  showVertical: boolean;
  /** Show the horizontal line (element is vertically centered) */
  showHorizontal: boolean;
}

/**
 * AlignmentGuides - Center guide lines for the actively dragged element
 *
 * Renders a vertical and/or horizontal line across the canvas when the
 * dragged element's center crosses the canvas center on that axis.
 *
 * @example
 * <AlignmentGuides showVertical={isCenteredX} showHorizontal={isCenteredY} />
 */
export const AlignmentGuides = ({
  showVertical,
  showHorizontal,
}: AlignmentGuidesProps) => (
  <>
    {showVertical && (
      <div
        className="absolute inset-y-0 left-1/2 pointer-events-none"
        style={{
          width: "1px",
          transform: "translateX(-50%)",
          background: GUIDE_COLOR,
          zIndex: Z_INDEX.guide,
        }}
      />
    )}
    {showHorizontal && (
      <div
        className="absolute inset-x-0 top-1/2 pointer-events-none"
        style={{
          height: "1px",
          transform: "translateY(-50%)",
          background: GUIDE_COLOR,
          zIndex: Z_INDEX.guide,
        }}
      />
    )}
  </>
);
