/**
 * TextBoxesSection Component
 *
 * Add, select, edit, and remove free-floating text boxes.
 */

import { ChevronDown, Type, X } from "lucide-react";
import type {
  FontPickerTarget,
  Screenshot,
  SelectedElement,
  TextBox,
} from "../../types";
import { parseRichText } from "../../lib/rich-text-canvas";
import { RichTextEditor } from "../RichTextEditor";
import { SidebarSection } from "./SidebarSection";
import { RangeSlider } from "./RangeSlider";
import { SavedColorSwatches } from "./SavedColorSwatches";
import { SLIDER_RANGES, STYLES } from "./constants";

interface TextBoxesSectionProps {
  /** Active screenshot data */
  screenshot: Screenshot;
  /** Currently selected element */
  selectedElement: SelectedElement | null;
  /** Set selected element handler */
  onSelectElement: (element: SelectedElement | null) => void;
  /** Add text box handler */
  onAdd: () => void;
  /** Remove text box handler */
  onRemove: (id: string) => void;
  /** Update text box handler */
  onUpdate: (id: string, updates: Partial<Omit<TextBox, "id">>) => void;
  /** Opens the font picker for the given text box */
  onOpenFontPicker: (target: FontPickerTarget) => void;
  /** Saved colors available for reuse */
  savedColors: string[];
  /** Saves a color to the palette */
  onSaveColor: (color: string) => void;
  /** Removes a color from the palette */
  onRemoveColor: (color: string) => void;
}

/** Single-line plain text label for a text box */
const getTextBoxLabel = (content: string): string =>
  parseRichText(content, "")
    .map((segment) => segment.text)
    .join("")
    .replace(/\s+/g, " ")
    .trim() || "Empty text";

/**
 * TextBoxesSection - Free text box management
 *
 * Lists the screenshot's text boxes and shows editing controls for the
 * selected one.
 *
 * @param props - Component props
 */
export const TextBoxesSection = ({
  screenshot,
  selectedElement,
  onSelectElement,
  onAdd,
  onRemove,
  onUpdate,
  onOpenFontPicker,
  savedColors,
  onSaveColor,
  onRemoveColor,
}: TextBoxesSectionProps) => {
  const selected =
    selectedElement?.type === "text" &&
    selectedElement.screenshotId === screenshot.id
      ? screenshot.textBoxes.find((box) => box.id === selectedElement.id)
      : undefined;

  return (
    <SidebarSection title="Text Boxes">
      <div className="space-y-2">
        <button onClick={onAdd} className={STYLES.uploadButton}>
          + Add Text
        </button>

        {screenshot.textBoxes.map((box) => {
          const label = getTextBoxLabel(box.content);
          return (
            <div
              key={box.id}
              className={`${STYLES.overlayItem} ${
                box.id === selected?.id
                  ? STYLES.overlayItemActive
                  : STYLES.overlayItemInactive
              }`}
            >
              <button
                onClick={() =>
                  onSelectElement({
                    type: "text",
                    id: box.id,
                    screenshotId: screenshot.id,
                  })
                }
                className="flex flex-1 min-w-0 items-center gap-2 text-left"
              >
                <Type className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                <span className="text-xs text-gray-300 truncate">{label}</span>
              </button>
              <button
                onClick={() => onRemove(box.id)}
                className={STYLES.iconButtonDelete}
                aria-label={`Remove text box: ${label}`}
                title="Remove"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}

        {selected && (
          <div className={STYLES.propertiesPanel}>
            {/* Keyed so each box gets its own editor state */}
            <RichTextEditor
              key={selected.id}
              value={selected.content}
              onChange={(content) => onUpdate(selected.id, { content })}
              placeholder="Enter text..."
            />
            <RangeSlider
              label="Text Size"
              value={selected.fontSize}
              min={SLIDER_RANGES.textBoxSize.min}
              max={SLIDER_RANGES.textBoxSize.max}
              unit="px"
              onChange={(fontSize) => onUpdate(selected.id, { fontSize })}
            />
            <RangeSlider
              label="Box Width"
              value={selected.width}
              min={SLIDER_RANGES.textBoxWidth.min}
              max={SLIDER_RANGES.textBoxWidth.max}
              step={SLIDER_RANGES.textBoxWidth.step}
              unit="%"
              onChange={(width) => onUpdate(selected.id, { width })}
            />
            <div>
              <span className="block text-xs text-gray-400 mb-1">
                Font Style
              </span>
              <button
                onClick={() => onOpenFontPicker({ textBoxId: selected.id })}
                className={STYLES.dropdownButton}
              >
                <span style={{ fontFamily: `'${selected.fontFamily}', sans-serif` }}>
                  {selected.fontFamily}
                </span>
                <ChevronDown size={16} className="text-gray-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-gray-400">
                <span className="block mb-1">Text Color</span>
                <input
                  type="color"
                  value={selected.color}
                  onChange={(e) => onUpdate(selected.id, { color: e.target.value })}
                  className={STYLES.colorInput}
                />
              </label>
              <SavedColorSwatches
                colors={savedColors}
                currentColor={selected.color}
                onPick={(color) => onUpdate(selected.id, { color })}
                onSave={onSaveColor}
                onRemove={onRemoveColor}
              />
            </div>
          </div>
        )}
      </div>
    </SidebarSection>
  );
};
