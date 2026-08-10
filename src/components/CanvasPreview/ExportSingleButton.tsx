/**
 * ExportSingleButton Component
 *
 * Button to export just one screenshot from the canvas.
 */

import { Download } from "lucide-react";

interface ExportSingleButtonProps {
  /** Handler for export action */
  onExport: () => void;
}

/**
 * ExportSingleButton - Single screenshot export button
 *
 * Displays a small download button in the bottom-right corner of a
 * screenshot card.
 *
 * @param props - Component props
 * @param props.onExport - Handler called when button is clicked
 *
 * @example
 * <ExportSingleButton onExport={() => handleExportSingle(screenshot.id)} />
 */
export const ExportSingleButton = ({ onExport }: ExportSingleButtonProps) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      onExport();
    }}
    className="absolute bottom-2 right-2 w-6 h-6 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white z-10"
    aria-label="Export this screenshot"
    title="Export this screenshot"
  >
    <Download className="w-3 h-3" />
  </button>
);
