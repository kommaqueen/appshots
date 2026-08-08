/**
 * BackgroundSection Component
 *
 * Background controls (solid color / gradient).
 */

import type { Screenshot, GradientPreset } from "../../types";
import { SidebarSection } from "./SidebarSection";
import { BackgroundPicker } from "./BackgroundPicker";

interface BackgroundSectionProps {
  /** Active screenshot data */
  screenshot: Screenshot;
  /** Available gradient presets */
  gradientPresets: GradientPreset[];
  /** Update screenshot handler */
  onUpdateScreenshot: (updates: Partial<Screenshot>) => void;
  /** Saved colors available for reuse */
  savedColors: string[];
  /** Saves a color to the palette */
  onSaveColor: (color: string) => void;
  /** Removes a color from the palette */
  onRemoveColor: (color: string) => void;
}

/**
 * BackgroundSection - Background controls
 *
 * Solid color / gradient background settings.
 *
 * @param props - Component props
 */
export const BackgroundSection = ({
  screenshot,
  gradientPresets,
  onUpdateScreenshot,
  savedColors,
  onSaveColor,
  onRemoveColor,
}: BackgroundSectionProps) => (
  <SidebarSection title="Background">
    <div className="space-y-4">
      <BackgroundPicker
        screenshot={screenshot}
        gradientPresets={gradientPresets}
        onUpdateScreenshot={onUpdateScreenshot}
        savedColors={savedColors}
        onSaveColor={onSaveColor}
        onRemoveColor={onRemoveColor}
      />
    </div>
  </SidebarSection>
);
