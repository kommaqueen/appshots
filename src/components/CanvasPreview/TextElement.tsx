/**
 * TextElement Component
 *
 * Renders a draggable text element (headline, subheadline, or free text box) with selection state.
 */

import type React from "react";
import { useLayoutEffect, useRef } from "react";
import { getTextSelectionStyles } from "./utils";
import { TEXT_ELEMENT_PADDING_PX, Z_INDEX } from "./constants";
import { normalizeRichTextHighlights } from "../../lib/rich-text-highlight";

interface TextElementProps {
  /** Type of text element */
  type: "headline" | "subheadline" | "text";
  /** HTML content to display */
  content: string;
  /** Horizontal position as percentage */
  x: number;
  /** Vertical position as percentage */
  y: number;
  /** Width as percentage */
  width: number;
  /** Font size in pixels */
  fontSize: number;
  /** Text color */
  color: string;
  /** Font family name */
  fontFamily: string;
  /** Stacking order (defaults to the headline/subheadline layer) */
  zIndex?: number;
  /** Whether this element is selected */
  isSelected: boolean;
  /** Whether mouse interactions are enabled */
  isInteractive: boolean;
  /** Handler for mouse down event */
  onMouseDown: (e: React.MouseEvent) => void;
  /** Called with the element's rendered content height (px, padding excluded) whenever it changes */
  onHeightChange?: (heightPx: number) => void;
}

/** Free text boxes start at normal weight so the Bold button is meaningful */
const FONT_WEIGHT_CLASS = {
  headline: "font-bold",
  subheadline: "font-semibold",
  text: "font-normal",
} as const;

/**
 * TextElement - Draggable text component for headlines, subheadlines, and text boxes
 *
 * Renders styled text that can be dragged to reposition.
 * Supports HTML content for rich text formatting.
 *
 * @param props - Component props
 *
 * @example
 * <TextElement
 *   type="headline"
 *   content="<b>Welcome</b>"
 *   x={50}
 *   y={10}
 *   width={80}
 *   fontSize={24}
 *   color="#ffffff"
 *   fontFamily="Inter"
 *   isSelected={true}
 *   isInteractive={true}
 *   onMouseDown={handleMouseDown}
 * />
 */
export const TextElement = ({
  type,
  content,
  x,
  y,
  width,
  fontSize,
  color,
  fontFamily,
  zIndex = Z_INDEX.text,
  isSelected,
  isInteractive,
  onMouseDown,
  onHeightChange,
}: TextElementProps) => {
  const normalizedContent = normalizeRichTextHighlights(content);
  const elementRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = elementRef.current;
    if (!node || !onHeightChange) return;

    const measure = () => {
      const contentHeight = Math.max(
        0,
        node.getBoundingClientRect().height - TEXT_ELEMENT_PADDING_PX * 2,
      );
      onHeightChange(contentHeight);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [onHeightChange]);

  return (
    <div
      ref={elementRef}
      data-draggable-element={type}
      className={`absolute cursor-move text-center select-none whitespace-pre-wrap overflow-hidden ${
        FONT_WEIGHT_CLASS[type]
      }`}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: "translateX(-50%)",
        width: `${width}%`,
        maxWidth: `${width}%`,
        fontSize: `${fontSize}px`,
        lineHeight: 1.1,
        color,
        fontFamily: `'${fontFamily}', sans-serif`,
        wordWrap: "break-word",
        overflowWrap: "break-word",
        zIndex,
        padding: `${TEXT_ELEMENT_PADDING_PX}px`,
        borderRadius: "4px",
        ...getTextSelectionStyles(isSelected),
      }}
      onMouseDown={isInteractive ? onMouseDown : undefined}
      onClick={(e) => e.stopPropagation()}
      dangerouslySetInnerHTML={{ __html: normalizedContent }}
    />
  );
};
