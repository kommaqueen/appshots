/**
 * CanvasPreview Module
 *
 * A collection of components for the main screenshot editing canvas.
 * Provides interactive preview, element positioning, and screenshot management.
 *
 * @module CanvasPreview
 *
 * @example
 * // Basic usage
 * import { CanvasPreview } from './components/CanvasPreview';
 *
 * <CanvasPreview />
 *
 * @example
 * // Using individual components
 * import {
 *   CanvasPreview,
 *   ScreenshotCard,
 *   TextElement,
 *   OverlayImage,
 * } from './components/CanvasPreview';
 */

// Main component
export { CanvasPreview } from "./CanvasPreview";

// Sub-components
export { Toolbar } from "./Toolbar";
export { ZoomControl } from "./ZoomControl";
export { ScreenshotCard } from "./ScreenshotCard";
export { TextElement } from "./TextElement";
export { OverlayImage } from "./OverlayImage";
export { DeviceContainer } from "./DeviceContainer";
export { RemoveButton } from "./RemoveButton";
export { ReorderButtons } from "./ReorderButtons";
export { SelectionHandles } from "./SelectionHandles";

// Hooks
export { useResizeObserver } from "./useResizeObserver";

// Utilities and constants
export { Z_INDEX, SELECTION_COLORS, ZOOM_MIN, ZOOM_MAX, ZOOM_STEP, ZOOM_DEFAULT } from "./constants";
export {
  getDropShadowFilter,
  isElementSelected,
  getTextSelectionStyles,
  getImageSelectionStyles,
  getOverlayImageStyles,
} from "./utils";
