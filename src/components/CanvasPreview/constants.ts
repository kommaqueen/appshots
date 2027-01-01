/**
 * CanvasPreview Constants
 *
 * Style constants and configuration values used across CanvasPreview components.
 */

/**
 * Z-index layers for proper element stacking order
 */
export const Z_INDEX = {
  /** Overlay images behind device */
  behindDevice: 10,
  /** Device frame */
  device: 50,
  /** Text elements (headline, subheadline) */
  text: 60,
  /** Overlay images in front of device */
  frontDevice: 100,
  /** Free text boxes, above images so they can label badges */
  textBox: 150,
  /** Center alignment guide lines, always above every other layer */
  guide: 200,
} as const;

/**
 * Selection highlight colors (purple theme)
 */
export const SELECTION_COLORS = {
  outline: "rgba(139, 92, 246, 0.8)",
  background: "rgba(139, 92, 246, 0.15)",
  shadow: "rgba(139, 92, 246, 0.4)",
  imageOutline: "rgba(255, 255, 255, 0.8)",
} as const;

/**
 * Color for center alignment guide lines shown while dragging.
 * Deliberately distinct from SELECTION_COLORS so guides never get
 * confused with selection outlines.
 */
export const GUIDE_COLOR = "#FF3B8D";

/**
 * Canvas zoom range. 100% is the "fit to view" baseline (today's default
 * look) — zoom scales the canvas visually from there, it is not 1:1 with
 * export pixel resolution.
 */
export const ZOOM_MIN = 25;
export const ZOOM_MAX = 200;
export const ZOOM_STEP = 25;
export const ZOOM_DEFAULT = 100;

/**
 * Padding on a TextElement's root div. Subtracted back out when measuring
 * rendered text height so the DOM and canvas render paths agree.
 */
export const TEXT_ELEMENT_PADDING_PX = 4;
