/**
 * CanvasPreview Utility Functions
 *
 * Helper functions for computing styles and handling element interactions.
 */

import type {
  ImageOverlay,
  Screenshot,
  SelectedElement,
  ShadowConfig,
} from "../../types";
import type { RenderableDevice } from "../../lib/device-overflow";
import { SELECTION_COLORS } from "./constants";

/**
 * Generates drop shadow CSS filter from shadow configuration.
 *
 * @param shadow - Shadow configuration object
 * @returns CSS filter string or undefined if shadow is disabled
 */
export const getDropShadowFilter = (
  shadow: ShadowConfig | undefined,
): string | undefined => {
  if (!shadow?.enabled) return undefined;
  return `drop-shadow(${shadow.offsetX}px ${shadow.offsetY}px ${shadow.blur}px ${shadow.color})`;
};

/**
 * Checks if an element is currently selected.
 *
 * @param isActiveScreenshot - Whether this screenshot is active
 * @param selectedElement - Currently selected element info
 * @param elementType - Type of element to check
 * @param elementId - Optional element ID for image elements
 * @returns True if the element is selected
 */
export const isElementSelected = (
  selectedElement: SelectedElement | null,
  elementType: string,
  screenshotId: string,
  elementId?: string,
): boolean => {
  if (!selectedElement) return false;
  if (selectedElement.type !== elementType) return false;
  if (selectedElement.screenshotId !== screenshotId) return false;
  if (elementId && selectedElement.id !== elementId) return false;
  return true;
};

/**
 * Generates selection styles for text elements (headline/subheadline).
 *
 * @param isSelected - Whether the element is selected
 * @returns Style object for selection highlight
 */
export const getTextSelectionStyles = (
  isSelected: boolean,
): React.CSSProperties => ({
  outline: isSelected ? `2px solid ${SELECTION_COLORS.outline}` : "none",
  outlineOffset: "2px",
  background: isSelected ? SELECTION_COLORS.background : "transparent",
  boxShadow: isSelected ? `0 0 0 1px ${SELECTION_COLORS.shadow}` : "none",
});

/**
 * Generates selection styles for image overlay elements.
 *
 * @param isSelected - Whether the element is selected
 * @returns Style object for selection highlight
 */
export const getImageSelectionStyles = (
  isSelected: boolean,
): React.CSSProperties => ({
  outline: isSelected ? `2px dashed ${SELECTION_COLORS.imageOutline}` : "none",
  outlineOffset: "4px",
});

export const getDeviceSelectionStyles = (
  isSelected: boolean,
): React.CSSProperties => getImageSelectionStyles(isSelected);

/**
 * Generates position and transform styles for overlay images.
 *
 * @param image - Overlay image data
 * @param zIndex - Z-index for stacking
 * @param isSelected - Whether the image is selected
 * @returns Style object for positioning
 */
export const getOverlayImageStyles = (
  image: ImageOverlay,
  zIndex: number,
  isSelected: boolean,
): React.CSSProperties => ({
  left: `${image.x}%`,
  top: `${image.y}%`,
  transform: `translate(-50%, -50%) rotate(${image.rotation ?? 0}deg)`,
  width: `${image.width}%`,
  height: `${image.height}%`,
  zIndex,
  ...getImageSelectionStyles(isSelected),
});

/**
 * Resolves the raw x/y position of the currently-dragged element, read
 * from the same screenshot/device data that's already being rendered.
 *
 * @param screenshot - Screenshot data for the active card
 * @param renderableDevices - Devices visible in this screenshot (including overflow)
 * @param selectedElement - Currently selected/dragged element info
 * @returns The element's raw x/y percentages, or null if not resolvable
 */
export const resolveDraggedElementCenter = (
  screenshot: Screenshot,
  renderableDevices: RenderableDevice[],
  selectedElement: SelectedElement | null,
): { x: number; y: number } | null => {
  if (!selectedElement) return null;

  switch (selectedElement.type) {
    case "headline":
      return { x: screenshot.headlineX, y: screenshot.headlineY };
    case "subheadline":
      return { x: screenshot.subheadlineX, y: screenshot.subheadlineY };
    case "text": {
      const textBox = screenshot.textBoxes.find(
        (box) => box.id === selectedElement.id,
      );
      return textBox ? { x: textBox.x, y: textBox.y } : null;
    }
    case "image": {
      const image = screenshot.overlayImages.find(
        (img) => img.id === selectedElement.id,
      );
      return image ? { x: image.x, y: image.y } : null;
    }
    case "device": {
      const entry = renderableDevices.find(
        (renderable) => renderable.device.id === selectedElement.id,
      );
      return entry ? { x: entry.device.x, y: entry.device.y } : null;
    }
    default:
      return null;
  }
};
