/**
 * SavedColorSwatches Component
 *
 * Reusable row of saved colors that can be applied, added to, or removed from.
 */

import { Plus, X } from "lucide-react";
import { STYLES } from "./constants";

interface SavedColorSwatchesProps {
  /** Saved color hex values */
  colors: string[];
  /** The color currently active in the field this row sits under (what "+" saves) */
  currentColor: string;
  /** Applies a saved color to the field */
  onPick: (color: string) => void;
  /** Saves the current color to the palette */
  onSave: (color: string) => void;
  /** Removes a saved color from the palette */
  onRemove: (color: string) => void;
}

/**
 * SavedColorSwatches - Reusable saved-color palette row
 *
 * Renders saved colors as clickable swatches (with a hover "remove" button),
 * plus a "+" swatch that saves the field's current color.
 *
 * @param props - Component props
 */
export const SavedColorSwatches = ({
  colors,
  currentColor,
  onPick,
  onSave,
  onRemove,
}: SavedColorSwatchesProps) => (
  <div className={STYLES.savedColorRow}>
    {colors.map((color) => (
      <div key={color} className="relative group">
        <button
          onClick={() => onPick(color)}
          className={STYLES.savedColorSwatch}
          style={{ backgroundColor: color }}
          title={color}
          aria-label={`Use saved color ${color}`}
        />
        <button
          onClick={() => onRemove(color)}
          className={STYLES.savedColorRemove}
          title="Remove saved color"
          aria-label={`Remove saved color ${color}`}
        >
          <X size={8} />
        </button>
      </div>
    ))}
    <button
      onClick={() => onSave(currentColor)}
      className={STYLES.savedColorAdd}
      title="Save current color"
      aria-label="Save current color"
    >
      <Plus size={10} />
    </button>
  </div>
);
