/**
 * CanvasPreview Component
 *
 * Main canvas area displaying all screenshots with interactive editing capabilities.
 * Supports drag-and-drop positioning, element selection, and screenshot management.
 *
 * Features:
 * - Horizontal scrolling screenshot gallery
 * - Drag-to-position text and overlay elements
 * - Add/remove screenshots
 * - Responsive preview scaling
 */

import { useState } from "react";
import { useEditor } from "../../context/EditorContext";
import { getRenderableDevicesForScreenshot } from "../../lib/device-overflow";
import { Toolbar } from "./Toolbar";
import { ScreenshotCard } from "./ScreenshotCard";
import { useResizeObserver } from "./useResizeObserver";
import { ZOOM_MIN, ZOOM_MAX, ZOOM_STEP, ZOOM_DEFAULT } from "./constants";

/**
 * CanvasPreview - Main screenshot editing canvas
 *
 * Displays all screenshots in a horizontal scrollable gallery.
 * The active screenshot can be edited by dragging elements.
 *
 * @example
 * <CanvasPreview />
 */
export const CanvasPreview = () => {
  const {
    screenshots,
    activeScreenshotId,
    setActiveScreenshotId,
    setSelectedElement,
    removeScreenshot,
    moveScreenshotLeft,
    moveScreenshotRight,
    handleElementMouseDown,
    handleElementMouseUp,
    getBackgroundStyle,
    addScreenshot,
    previewRef,
    canvasContainerRef,
    selectedElement,
    isDragging,
    draggedElementHeightPercent,
    headlineFontSize,
    subheadlineFontSize,
    previewDimensions,
    setPreviewDimensions,
    exportSize,
    handleExportSingle,
  } = useEditor();

  // Track preview dimensions for export scaling
  useResizeObserver({
    elementRef: previewRef,
    onResize: setPreviewDimensions,
    deps: [activeScreenshotId],
  });

  // Live text needs the same preview-width-to-export-width ratio the
  // exporter uses, so it rescales with the actual rendered card size
  // instead of assuming a fixed 1/3 preview scale.
  const textScale =
    previewDimensions.width > 0
      ? previewDimensions.width / exportSize.width
      : 1 / 3;

  const [zoom, setZoom] = useState(ZOOM_DEFAULT);
  const handleZoomIn = () => setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP));
  const handleZoomOut = () => setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP));

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Toolbar
        onAddScreenshot={addScreenshot}
        screenshotCount={screenshots.length}
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        canZoomIn={zoom < ZOOM_MAX}
        canZoomOut={zoom > ZOOM_MIN}
      />

      {/* Preview area with scroll in both axes (zooming in can exceed the container) */}
      <div
        ref={canvasContainerRef}
        className="flex-1 overflow-auto bg-[#0a0a0a] p-6"
      >
        <div
          className="flex gap-1 h-full min-w-max justify-center"
          style={{ transform: `scale(${zoom / 100})`, transformOrigin: "center" }}
        >
          {screenshots.map((screenshot, index) => {
            const renderableDevices = getRenderableDevicesForScreenshot(
              screenshots,
              index,
            );

            return (
              <ScreenshotCard
                key={screenshot.id}
                screenshot={screenshot}
                renderableDevices={renderableDevices}
                isActive={activeScreenshotId === screenshot.id}
                canRemove={screenshots.length > 1}
                canMoveLeft={index > 0}
                canMoveRight={index < screenshots.length - 1}
                selectedElement={selectedElement}
                isDragging={isDragging}
                draggedElementHeightPercent={draggedElementHeightPercent}
                exportSize={exportSize}
                headlineFontSize={headlineFontSize}
                subheadlineFontSize={subheadlineFontSize}
                textScale={textScale}
                previewRef={previewRef}
                getBackgroundStyle={getBackgroundStyle}
                onSelect={() => {
                  if (activeScreenshotId !== screenshot.id) {
                    setActiveScreenshotId(screenshot.id);
                    setSelectedElement(null);
                  }
                }}
                onRemove={() => removeScreenshot(screenshot.id)}
                onExport={() => handleExportSingle(screenshot.id)}
                onMoveLeft={() => moveScreenshotLeft(screenshot.id)}
                onMoveRight={() => moveScreenshotRight(screenshot.id)}
                onDeselect={() => setSelectedElement(null)}
                onElementMouseDown={handleElementMouseDown}
                onElementMouseUp={handleElementMouseUp}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
