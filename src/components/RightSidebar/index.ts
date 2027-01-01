/**
 * RightSidebar Module
 *
 * Sidebar component with layout, content, and appearance controls.
 *
 * @module RightSidebar
 *
 * @example
 * // Basic usage
 * import { RightSidebar } from './components/RightSidebar';
 *
 * <RightSidebar />
 *
 * @example
 * // Using individual components
 * import {
 *   LayoutSection,
 *   ContentSection,
 *   BackgroundSection,
 *   RangeSlider,
 *   Toggle,
 * } from './components/RightSidebar';
 */

// Main component
export { RightSidebar } from "./RightSidebar";

// Section components
export { PositionPresets } from "./PositionPresets";
export { LayoutSection } from "./LayoutSection";
export { ContentSection } from "./ContentSection";
export { BackgroundSection } from "./BackgroundSection";
export { LayersSection } from "./LayersSection";
export { TextBoxesSection } from "./TextBoxesSection";

// Sub-components
export { SidebarSection } from "./SidebarSection";
export { RangeSlider } from "./RangeSlider";
export { Toggle } from "./Toggle";
export { ShadowControls } from "./ShadowControls";
export { BackgroundPicker } from "./BackgroundPicker";
export { OverlayImageItem } from "./OverlayImageItem";
export { OverlayImageProperties } from "./OverlayImageProperties";
export { SavedColorSwatches } from "./SavedColorSwatches";

// Types
export type {
  SelectedElement,
  SidebarSectionProps,
  RangeSliderProps,
  ToggleProps,
  ShadowControlsProps,
  OverlayImageItemProps,
  OverlayImagePropertiesProps,
} from "./types";

// Constants
export { STYLES, SLIDER_RANGES } from "./constants";
