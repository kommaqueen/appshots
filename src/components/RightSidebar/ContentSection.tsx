/**
 * ContentSection Component
 *
 * Text content editors for headline and subheadline, including
 * per-field size, font, and color controls.
 */

import { ChevronDown } from "lucide-react";
import type { Screenshot } from "../../types";
import { SidebarSection } from "./SidebarSection";
import { RichTextEditor } from "../RichTextEditor";
import { RangeSlider } from "./RangeSlider";
import { Toggle } from "./Toggle";
import { SavedColorSwatches } from "./SavedColorSwatches";
import { SLIDER_RANGES, STYLES } from "./constants";

interface ContentSectionProps {
  /** Active screenshot data */
  screenshot: Screenshot;
  /** Update screenshot handler */
  onUpdateScreenshot: (updates: Partial<Screenshot>) => void;
  /** Headline font size */
  headlineFontSize: number;
  /** Subheadline font size */
  subheadlineFontSize: number;
  /** Set headline font size handler */
  onHeadlineSizeChange: (size: number) => void;
  /** Set subheadline font size handler */
  onSubheadlineSizeChange: (size: number) => void;
  /** Opens the font picker for the given field */
  onOpenFontPicker: (target: "headline" | "subheadline") => void;
  /** Saved colors available for reuse */
  savedColors: string[];
  /** Saves a color to the palette */
  onSaveColor: (color: string) => void;
  /** Removes a color from the palette */
  onRemoveColor: (color: string) => void;
}

/**
 * ContentSection - Text content editors
 *
 * Rich text editors for headline and subheadline, each with its own
 * size, font, and color controls.
 *
 * @param props - Component props
 */
export const ContentSection = ({
  screenshot,
  onUpdateScreenshot,
  headlineFontSize,
  subheadlineFontSize,
  onHeadlineSizeChange,
  onSubheadlineSizeChange,
  onOpenFontPicker,
  savedColors,
  onSaveColor,
  onRemoveColor,
}: ContentSectionProps) => (
  <SidebarSection title="Content">
    <div className="space-y-4">
      <div>
        <label className="block text-xs text-gray-400 mb-1">Headline</label>
        <RichTextEditor
          value={screenshot.headline}
          onChange={(html) => onUpdateScreenshot({ headline: html })}
          placeholder="Enter headline..."
        />
        <RangeSlider
          label="Headline Size"
          value={headlineFontSize}
          min={SLIDER_RANGES.headlineSize.min}
          max={SLIDER_RANGES.headlineSize.max}
          unit="px"
          onChange={onHeadlineSizeChange}
        />

        <div className="mt-3">
          <label className="block text-xs text-gray-400 mb-1">Font Style</label>
          <button
            onClick={() => onOpenFontPicker("headline")}
            className={STYLES.dropdownButton}
          >
            <span
              style={{ fontFamily: `'${screenshot.headlineFontFamily}', sans-serif` }}
            >
              {screenshot.headlineFontFamily}
            </span>
            <ChevronDown size={16} className="text-gray-400" />
          </button>
        </div>

        <div className="mt-3">
          <label className="block text-xs text-gray-400 mb-1">Text Color</label>
          <input
            type="color"
            value={screenshot.headlineTextColor}
            onChange={(e) =>
              onUpdateScreenshot({ headlineTextColor: e.target.value })
            }
            className={STYLES.colorInput}
          />
          <SavedColorSwatches
            colors={savedColors}
            currentColor={screenshot.headlineTextColor}
            onPick={(color) => onUpdateScreenshot({ headlineTextColor: color })}
            onSave={onSaveColor}
            onRemove={onRemoveColor}
          />
        </div>
      </div>

      <div>
        <div className="mb-1">
          <Toggle
            label="Subheadline"
            enabled={screenshot.subheadlineVisible}
            onChange={(enabled) =>
              onUpdateScreenshot({ subheadlineVisible: enabled })
            }
          />
        </div>
        <RichTextEditor
          value={screenshot.subheadline}
          onChange={(html) => onUpdateScreenshot({ subheadline: html })}
          placeholder="Enter subheadline..."
        />
        <RangeSlider
          label="Subheadline Size"
          value={subheadlineFontSize}
          min={SLIDER_RANGES.subheadlineSize.min}
          max={SLIDER_RANGES.subheadlineSize.max}
          unit="px"
          onChange={onSubheadlineSizeChange}
        />

        <div className="mt-3">
          <label className="block text-xs text-gray-400 mb-1">Font Style</label>
          <button
            onClick={() => onOpenFontPicker("subheadline")}
            className={STYLES.dropdownButton}
          >
            <span
              style={{
                fontFamily: `'${screenshot.subheadlineFontFamily}', sans-serif`,
              }}
            >
              {screenshot.subheadlineFontFamily}
            </span>
            <ChevronDown size={16} className="text-gray-400" />
          </button>
        </div>

        <div className="mt-3">
          <label className="block text-xs text-gray-400 mb-1">Text Color</label>
          <input
            type="color"
            value={screenshot.subheadlineTextColor}
            onChange={(e) =>
              onUpdateScreenshot({ subheadlineTextColor: e.target.value })
            }
            className={STYLES.colorInput}
          />
          <SavedColorSwatches
            colors={savedColors}
            currentColor={screenshot.subheadlineTextColor}
            onPick={(color) => onUpdateScreenshot({ subheadlineTextColor: color })}
            onSave={onSaveColor}
            onRemove={onRemoveColor}
          />
        </div>
      </div>
    </div>
  </SidebarSection>
);
