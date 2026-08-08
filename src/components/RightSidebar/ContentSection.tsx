/**
 * ContentSection Component
 *
 * Text content editors for headline and subheadline.
 */

import type { Screenshot } from "../../types";
import { SidebarSection } from "./SidebarSection";
import { RichTextEditor } from "../RichTextEditor";
import { RangeSlider } from "./RangeSlider";
import { SLIDER_RANGES } from "./constants";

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
}

/**
 * ContentSection - Text content editors
 *
 * Rich text editors for headline and subheadline.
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
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1">Subheadline</label>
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
      </div>
    </div>
  </SidebarSection>
);
