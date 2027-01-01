/**
 * ScreenshotCard Component
 *
 * Individual screenshot preview card with all interactive elements.
 */

import { useCallback, useRef, useState, type RefObject } from "react";
import type {
  Screenshot,
  ElementType,
  ExportSize,
  SelectedElement,
} from "../../types";
import type { RenderableDevice } from "../../lib/device-overflow";
import { RemoveButton } from "./RemoveButton";
import { ReorderButtons } from "./ReorderButtons";
import { ExportSingleButton } from "./ExportSingleButton";
import { OverlayImage } from "./OverlayImage";
import { TextElement } from "./TextElement";
import { DeviceContainer } from "./DeviceContainer";
import { AlignmentGuides } from "./AlignmentGuides";
import { isElementSelected, resolveDraggedElementCenter } from "./utils";
import { Z_INDEX } from "./constants";
import {
  Y_ANCHOR_BY_ELEMENT_TYPE,
  getVisualCenterPercent,
  isAtCenterPercent,
} from "../../lib/alignment-guides";
import { getEffectiveSubheadlineYPercent } from "../../lib/text-stacking";

interface ScreenshotCardProps {
  /** Screenshot data */
  screenshot: Screenshot;
  /** Devices visible in this screenshot, including overflow from neighbors */
  renderableDevices: RenderableDevice[];
  /** Whether this screenshot is currently active */
  isActive: boolean;
  /** Whether this screenshot can be removed */
  canRemove: boolean;
  /** Whether this screenshot can move left (not already first) */
  canMoveLeft: boolean;
  /** Whether this screenshot can move right (not already last) */
  canMoveRight: boolean;
  /** Currently selected element */
  selectedElement: SelectedElement | null;
  /** Whether an element is currently being dragged */
  isDragging: boolean;
  /** Height of the currently-dragged element, as a percentage of the card */
  draggedElementHeightPercent: number;
  /** Export size for aspect ratio */
  exportSize: ExportSize;
  /** Headline font size in pixels */
  headlineFontSize: number;
  /** Subheadline font size in pixels */
  subheadlineFontSize: number;
  /** Ratio of the rendered preview card width to the export width, applied to text font sizes */
  textScale: number;
  /** Ref for preview element (only attached to active screenshot) */
  previewRef: RefObject<HTMLDivElement | null>;
  /** Background style getter */
  getBackgroundStyle: (screenshot: Screenshot) => string;
  /** Handler for selecting this screenshot */
  onSelect: () => void;
  /** Handler for removing this screenshot */
  onRemove: () => void;
  /** Handler for exporting this screenshot alone */
  onExport: () => void;
  /** Handler to move this screenshot one position left */
  onMoveLeft: () => void;
  /** Handler to move this screenshot one position right */
  onMoveRight: () => void;
  /** Handler for deselecting elements */
  onDeselect: () => void;
  /** Handler for element mouse down */
  onElementMouseDown: (
    e: React.MouseEvent,
    type: ElementType,
    screenshotId: string,
    id?: string,
  ) => void;
  /** Handler for element mouse up */
  onElementMouseUp: () => void;
}

/**
 * ScreenshotCard - Complete screenshot preview with all elements
 *
 * Renders a screenshot canvas with device frame, text elements,
 * and overlay images. Handles selection and drag interactions.
 *
 * @param props - Component props
 */
export const ScreenshotCard = ({
  screenshot,
  renderableDevices,
  isActive,
  canRemove,
  canMoveLeft,
  canMoveRight,
  selectedElement,
  isDragging,
  draggedElementHeightPercent,
  exportSize,
  headlineFontSize,
  subheadlineFontSize,
  textScale,
  previewRef,
  getBackgroundStyle,
  onSelect,
  onRemove,
  onExport,
  onMoveLeft,
  onMoveRight,
  onDeselect,
  onElementMouseDown,
  onElementMouseUp,
}: ScreenshotCardProps) => {
  // Split overlay images by layer
  const behindImages = screenshot.overlayImages.filter(
    (img) => img.layer === "behind",
  );
  const frontImages = screenshot.overlayImages.filter(
    (img) => img.layer !== "behind",
  );

  // Alignment guides for the element currently being dragged in this card
  const showGuides =
    isActive && isDragging && selectedElement?.screenshotId === screenshot.id;
  const draggedCenter = showGuides
    ? resolveDraggedElementCenter(screenshot, renderableDevices, selectedElement)
    : null;
  let showVerticalGuide = false;
  let showHorizontalGuide = false;
  if (draggedCenter && selectedElement) {
    const yAnchor = Y_ANCHOR_BY_ELEMENT_TYPE[selectedElement.type];
    showVerticalGuide = isAtCenterPercent(
      getVisualCenterPercent(draggedCenter.x, 0, "center"),
    );
    showHorizontalGuide = isAtCenterPercent(
      getVisualCenterPercent(draggedCenter.y, draggedElementHeightPercent, yAnchor),
    );
  }

  // Handle background click to deselect
  const handleBackgroundMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (isActive && !target.closest("[data-draggable-element]")) {
      onDeselect();
    }
  };

  // Track the headline's actual rendered height so a long, wrapped headline
  // can push the subheadline down instead of overlapping it.
  const contentRef = useRef<HTMLDivElement>(null);
  const [headlineHeightPercent, setHeadlineHeightPercent] = useState(0);
  const handleHeadlineHeightChange = useCallback((heightPx: number) => {
    const containerHeight = contentRef.current?.getBoundingClientRect().height ?? 0;
    if (containerHeight > 0) {
      setHeadlineHeightPercent((heightPx / containerHeight) * 100);
    }
  }, []);
  const effectiveSubheadlineY = getEffectiveSubheadlineYPercent(
    screenshot.headlineY,
    headlineHeightPercent,
    screenshot.subheadlineY,
  );

  return (
    <div
      ref={isActive ? previewRef : undefined}
      data-screenshot-card="true"
      onClick={onSelect}
      onMouseUp={onElementMouseUp}
      onMouseDown={handleBackgroundMouseDown}
      className={`relative h-full rounded-xl overflow-hidden cursor-pointer transition-all ${
        isActive ? "opacity-100" : "opacity-70 hover:opacity-100"
      }`}
      style={{
        background: getBackgroundStyle(screenshot),
        aspectRatio: `${exportSize.width}/${exportSize.height}`,
        boxShadow: isActive
          ? "inset 0 0 0 2px rgba(255, 255, 255, 0.95)"
          : undefined,
      }}
    >
      {/* Remove button */}
      {canRemove && <RemoveButton onRemove={onRemove} />}

      {/* Export this screenshot alone */}
      <ExportSingleButton onExport={onExport} />

      {/* Reorder buttons */}
      {(canMoveLeft || canMoveRight) && (
        <ReorderButtons
          onMoveLeft={onMoveLeft}
          onMoveRight={onMoveRight}
          canMoveLeft={canMoveLeft}
          canMoveRight={canMoveRight}
        />
      )}

      {/* Content layer */}
      <div ref={contentRef} className="absolute inset-0 select-none">
        {/* Overlay images behind device */}
        {behindImages.map((image, index) => (
          <OverlayImage
            key={image.id}
            image={image}
            zIndex={Z_INDEX.behindDevice + index}
            isSelected={isElementSelected(
              isActive ? selectedElement : null,
              "image",
              screenshot.id,
              image.id,
            )}
            isInteractive={isActive}
            onMouseDown={(e) =>
              onElementMouseDown(e, "image", screenshot.id, image.id)
            }
          />
        ))}

        {/* Headline */}
        <TextElement
          type="headline"
          content={screenshot.headline}
          x={screenshot.headlineX}
          y={screenshot.headlineY}
          width={screenshot.headlineWidth}
          fontSize={headlineFontSize * textScale}
          color={screenshot.headlineTextColor}
          fontFamily={screenshot.headlineFontFamily}
          isSelected={
            isActive &&
            isElementSelected(selectedElement, "headline", screenshot.id)
          }
          isInteractive={isActive}
          onMouseDown={(e) => onElementMouseDown(e, "headline", screenshot.id)}
          onHeightChange={handleHeadlineHeightChange}
        />

        {/* Subheadline */}
        {screenshot.subheadlineVisible && (
          <TextElement
            type="subheadline"
            content={screenshot.subheadline}
            x={screenshot.subheadlineX}
            y={effectiveSubheadlineY}
            width={screenshot.subheadlineWidth}
            fontSize={subheadlineFontSize * textScale}
            color={screenshot.subheadlineTextColor}
            fontFamily={screenshot.subheadlineFontFamily}
            isSelected={
              isActive &&
              isElementSelected(selectedElement, "subheadline", screenshot.id)
            }
            isInteractive={isActive}
            onMouseDown={(e) =>
              onElementMouseDown(e, "subheadline", screenshot.id)
            }
          />
        )}

        {/* Devices, including visible overflow from neighboring screenshots */}
        {renderableDevices.map(({ device, localX, ownerScreenshotId }, index) => (
          <DeviceContainer
            key={`${ownerScreenshotId}-${device.id}`}
            device={device}
            renderX={localX}
            zIndex={Z_INDEX.device + index}
            isSelected={isElementSelected(
              selectedElement,
              "device",
              ownerScreenshotId,
              device.id,
            )}
            isInteractive
            onMouseDown={(e) =>
              onElementMouseDown(e, "device", ownerScreenshotId, device.id)
            }
          />
        ))}

        {/* Overlay images in front of device */}
        {frontImages.map((image, index) => (
          <OverlayImage
            key={image.id}
            image={image}
            zIndex={Z_INDEX.frontDevice + index}
            isSelected={isElementSelected(
              isActive ? selectedElement : null,
              "image",
              screenshot.id,
              image.id,
            )}
            isInteractive={isActive}
            onMouseDown={(e) =>
              onElementMouseDown(e, "image", screenshot.id, image.id)
            }
          />
        ))}

        {/* Free text boxes */}
        {screenshot.textBoxes.map((textBox, index) => (
          <TextElement
            key={textBox.id}
            type="text"
            content={textBox.content}
            x={textBox.x}
            y={textBox.y}
            width={textBox.width}
            fontSize={textBox.fontSize * textScale}
            color={textBox.color}
            fontFamily={textBox.fontFamily}
            zIndex={Z_INDEX.textBox + index}
            isSelected={isElementSelected(
              isActive ? selectedElement : null,
              "text",
              screenshot.id,
              textBox.id,
            )}
            isInteractive={isActive}
            onMouseDown={(e) =>
              onElementMouseDown(e, "text", screenshot.id, textBox.id)
            }
          />
        ))}

        {/* Center alignment guides for the actively dragged element */}
        {(showVerticalGuide || showHorizontalGuide) && (
          <AlignmentGuides
            showVertical={showVerticalGuide}
            showHorizontal={showHorizontalGuide}
          />
        )}
      </div>
    </div>
  );
};
