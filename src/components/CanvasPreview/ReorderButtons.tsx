/**
 * ReorderButtons Component
 *
 * Buttons to move a screenshot left or right in the canvas order.
 */

import { ChevronLeft, ChevronRight } from "lucide-react";

interface ReorderButtonsProps {
  /** Handler to move the screenshot one position left */
  onMoveLeft: () => void;
  /** Handler to move the screenshot one position right */
  onMoveRight: () => void;
  /** Whether the screenshot can move left (not already first) */
  canMoveLeft: boolean;
  /** Whether the screenshot can move right (not already last) */
  canMoveRight: boolean;
}

/**
 * ReorderButtons - Screenshot reorder controls
 *
 * Displays small left/right chevron buttons in the top-left corner of a
 * screenshot card, disabled at the ends of the list.
 *
 * @param props - Component props
 *
 * @example
 * <ReorderButtons onMoveLeft={...} onMoveRight={...} canMoveLeft canMoveRight />
 */
export const ReorderButtons = ({
  onMoveLeft,
  onMoveRight,
  canMoveLeft,
  canMoveRight,
}: ReorderButtonsProps) => (
  <div className="absolute top-2 left-2 flex gap-1 z-10">
    <button
      onClick={(e) => {
        e.stopPropagation();
        onMoveLeft();
      }}
      disabled={!canMoveLeft}
      className="w-6 h-6 bg-black/50 hover:bg-black/70 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-black/50 rounded-full flex items-center justify-center text-white"
      aria-label="Move screenshot left"
      title="Move left"
    >
      <ChevronLeft className="w-3.5 h-3.5" />
    </button>
    <button
      onClick={(e) => {
        e.stopPropagation();
        onMoveRight();
      }}
      disabled={!canMoveRight}
      className="w-6 h-6 bg-black/50 hover:bg-black/70 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-black/50 rounded-full flex items-center justify-center text-white"
      aria-label="Move screenshot right"
      title="Move right"
    >
      <ChevronRight className="w-3.5 h-3.5" />
    </button>
  </div>
);
