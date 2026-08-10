/**
 * ExportSection Component
 *
 * Export size selection and export button section.
 */

import type { ExportSize } from "../../types";
import { SidebarSection } from "./SidebarSection";
import { SelectionButton } from "./SelectionButton";
import { STYLES } from "./constants";
import { Toggle } from "../RightSidebar/Toggle";

interface ExportSectionProps {
  /** Available export sizes */
  exportSizes: ExportSize[];
  /** Currently selected export size ID */
  selectedSizeId: string;
  /** Number of screenshots to export */
  screenshotCount: number;
  /** Whether exported PNGs should have their alpha channel removed */
  flattenAlpha: boolean;
  /** Handler for size selection */
  onSizeSelect: (sizeId: string) => void;
  /** Handler for the alpha-flattening toggle */
  onFlattenAlphaChange: (flatten: boolean) => void;
  /** Handler for export action */
  onExport: () => void;
}

/**
 * ExportSection - Export size and action section
 *
 * Displays export size options and the export button
 * with screenshot count.
 *
 * @param props - Component props
 *
 * @example
 * <ExportSection
 *   exportSizes={exportSizes}
 *   selectedSizeId={exportSizeId}
 *   screenshotCount={screenshots.length}
 *   onSizeSelect={setExportSizeId}
 *   onExport={handleExport}
 * />
 */
export const ExportSection = ({
  exportSizes,
  selectedSizeId,
  screenshotCount,
  flattenAlpha,
  onSizeSelect,
  onFlattenAlphaChange,
  onExport,
}: ExportSectionProps) => (
  <SidebarSection title="Export">
    {/* Size options */}
    <div className={STYLES.buttonList}>
      {exportSizes.map((size) => (
        <SelectionButton
          key={size.id}
          label={size.label}
          isSelected={selectedSizeId === size.id}
          onClick={() => onSizeSelect(size.id)}
        />
      ))}
    </div>

    <Toggle
      label="Remove alpha channel (App Store requirement)"
      enabled={flattenAlpha}
      onChange={onFlattenAlphaChange}
    />

    {/* Export button */}
    <button onClick={onExport} className={STYLES.primaryButton}>
      Export All ({screenshotCount})
    </button>
  </SidebarSection>
);
