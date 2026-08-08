/**
 * Toolbar Component
 *
 * Top toolbar for the canvas preview area with screenshot management controls.
 */

import { Plus } from "lucide-react";
import { ZoomControl } from "./ZoomControl";

interface ToolbarProps {
  /** Callback to add a new screenshot */
  onAddScreenshot: () => void;
  /** Total number of screenshots */
  screenshotCount: number;
  /** Current zoom percentage */
  zoom: number;
  /** Zoom in one step */
  onZoomIn: () => void;
  /** Zoom out one step */
  onZoomOut: () => void;
  /** Whether zooming in is still possible */
  canZoomIn: boolean;
  /** Whether zooming out is still possible */
  canZoomOut: boolean;
}

/**
 * Toolbar - Canvas top toolbar with controls
 *
 * Displays the "Add Screenshot" button and screenshot count.
 *
 * @param props - Component props
 * @param props.onAddScreenshot - Handler for adding new screenshot
 * @param props.screenshotCount - Current number of screenshots
 *
 * @example
 * <Toolbar onAddScreenshot={addScreenshot} screenshotCount={3} />
 */
export const Toolbar = ({
  onAddScreenshot,
  screenshotCount,
  zoom,
  onZoomIn,
  onZoomOut,
  canZoomIn,
  canZoomOut,
}: ToolbarProps) => (
  <div className="h-14 border-b border-white/10 bg-[#141414] flex items-center px-4 gap-4">
    <div className="flex items-center gap-2">
      <button
        onClick={onAddScreenshot}
        className="flex items-center gap-1.5 bg-white hover:bg-neutral-200 text-black text-sm font-medium px-3 py-1.5 rounded-md transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add Screenshot
      </button>
    </div>
    <div className="flex-1" />
    <ZoomControl
      zoom={zoom}
      onZoomIn={onZoomIn}
      onZoomOut={onZoomOut}
      canZoomIn={canZoomIn}
      canZoomOut={canZoomOut}
    />
    <span className="text-xs text-gray-400">
      {screenshotCount} screenshot{screenshotCount !== 1 ? "s" : ""}
    </span>
  </div>
);
