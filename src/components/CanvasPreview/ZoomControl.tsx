/**
 * ZoomControl Component
 *
 * Minus/percentage/plus zoom widget for the canvas toolbar.
 */

import { Minus, Plus } from "lucide-react";

interface ZoomControlProps {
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
 * ZoomControl - Canvas zoom widget
 *
 * @example
 * <ZoomControl zoom={100} onZoomIn={...} onZoomOut={...} canZoomIn canZoomOut />
 */
export const ZoomControl = ({
  zoom,
  onZoomIn,
  onZoomOut,
  canZoomIn,
  canZoomOut,
}: ZoomControlProps) => (
  <div className="flex items-center gap-1 bg-[#1e1e1e] rounded-md p-0.5">
    <button
      onClick={onZoomOut}
      disabled={!canZoomOut}
      className="p-1 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed rounded transition-colors"
      aria-label="Zoom out"
      title="Zoom out"
    >
      <Minus size={14} />
    </button>
    <span className="text-xs text-gray-300 w-10 text-center tabular-nums select-none">
      {zoom}%
    </span>
    <button
      onClick={onZoomIn}
      disabled={!canZoomIn}
      className="p-1 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed rounded transition-colors"
      aria-label="Zoom in"
      title="Zoom in"
    >
      <Plus size={14} />
    </button>
  </div>
);
