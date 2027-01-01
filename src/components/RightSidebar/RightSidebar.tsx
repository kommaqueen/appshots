/**
 * RightSidebar Component
 *
 * Main sidebar containing position presets, layout, content, appearance, and overlay image controls.
 *
 * Features:
 * - Position presets for quick device positioning
 * - Device layout controls (size, position, rotation, shadow)
 * - Text content editors (headline, subheadline) with per-field font/color
 * - Background settings (color, gradient)
 * - Free text boxes
 * - Overlay image management
 */

import { PanelRightClose, PanelRightOpen, Undo2, Redo2 } from "lucide-react";
import { useEditor } from "../../context/EditorContext";
import { gradientPresets } from "../../constants";
import { DeviceInstancesSection } from "./DeviceInstancesSection";
import { ScreenshotImageSection } from "./ScreenshotImageSection";
import { PositionPresets } from "./PositionPresets";
import { LayoutSection } from "./LayoutSection";
import { ContentSection } from "./ContentSection";
import { BackgroundSection } from "./BackgroundSection";
import { LayersSection } from "./LayersSection";
import { TextBoxesSection } from "./TextBoxesSection";
import { STYLES } from "./constants";

/**
 * RightSidebar - Main properties sidebar
 *
 * Provides all editing controls for the active screenshot.
 *
 * @example
 * <RightSidebar />
 */
export const RightSidebar = () => {
  const {
    activeProject,
    activeScreenshot,
    activeDevice,
    updateActiveScreenshot,
    addSavedColor,
    removeSavedColor,
    undo,
    redo,
    canUndo,
    canRedo,
    headlineFontSize,
    setHeadlineFontSize,
    subheadlineFontSize,
    setSubheadlineFontSize,
    setFontPickerTarget,
    fileInputRef,
    handleFileUpload,
    removeDeviceImage,
    addTextBox,
    removeTextBox,
    updateTextBox,
    overlayImageInputRef,
    addOverlayImage,
    selectedElement,
    setSelectedElement,
    removeOverlayImage,
    updateOverlayImageSize,
    updateOverlayImageLayer,
    updateOverlayImageRotation,
    updateOverlayImageShadow,
    addDevice,
    selectDevice,
    removeDevice,
    bringDeviceForward,
    sendDeviceBackward,
    bringImageForward,
    sendImageBackward,
    isRightSidebarCollapsed,
    setIsRightSidebarCollapsed,
  } = useEditor();

  if (isRightSidebarCollapsed) {
    return (
      <aside className={STYLES.sidebarCollapsed}>
        <div className="p-2">
          <button
            onClick={() => setIsRightSidebarCollapsed(false)}
            className={STYLES.collapseToggle}
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelRightOpen size={16} />
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside className={STYLES.sidebar}>
      <div className={STYLES.header}>
        <div className="flex items-center gap-1">
          <button
            onClick={undo}
            disabled={!canUndo}
            className={STYLES.collapseToggle}
            aria-label="Undo"
            title="Undo"
          >
            <Undo2 size={16} />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            className={STYLES.collapseToggle}
            aria-label="Redo"
            title="Redo"
          >
            <Redo2 size={16} />
          </button>
        </div>
        <button
          onClick={() => setIsRightSidebarCollapsed(true)}
          className={STYLES.collapseToggle}
          aria-label="Collapse sidebar"
          title="Collapse sidebar"
        >
          <PanelRightClose size={16} />
        </button>
      </div>

      <div className={STYLES.content}>
        <DeviceInstancesSection
          screenshot={activeScreenshot}
          onAddDevice={addDevice}
          onSelectDevice={selectDevice}
          onRemoveDevice={removeDevice}
          onBringForward={bringDeviceForward}
          onSendBackward={sendDeviceBackward}
        />

        {activeDevice && (
          <ScreenshotImageSection
            device={activeDevice}
            fileInputRef={fileInputRef}
            onFileUpload={handleFileUpload}
            onRemoveImage={removeDeviceImage}
          />
        )}

        <TextBoxesSection
          screenshot={activeScreenshot}
          selectedElement={selectedElement}
          onSelectElement={setSelectedElement}
          onAdd={addTextBox}
          onRemove={removeTextBox}
          onUpdate={updateTextBox}
          onOpenFontPicker={setFontPickerTarget}
          savedColors={activeProject.savedColors}
          onSaveColor={addSavedColor}
          onRemoveColor={removeSavedColor}
        />

        <LayersSection
          screenshot={activeScreenshot}
          selectedElement={selectedElement}
          overlayImageInputRef={overlayImageInputRef}
          onSelectElement={setSelectedElement}
          onAddImage={addOverlayImage}
          onRemoveImage={removeOverlayImage}
          onUpdateSize={updateOverlayImageSize}
          onUpdateLayer={updateOverlayImageLayer}
          onUpdateRotation={updateOverlayImageRotation}
          onUpdateShadow={updateOverlayImageShadow}
          onBringForward={bringImageForward}
          onSendBackward={sendImageBackward}
          savedColors={activeProject.savedColors}
          onSaveColor={addSavedColor}
          onRemoveColor={removeSavedColor}
        />

        {activeDevice && (
          <PositionPresets
            device={activeDevice}
            onUpdateDevice={(updates) =>
              updateActiveScreenshot({
                devices: activeScreenshot.devices.map((device) =>
                  device.id === activeDevice.id ? { ...device, ...updates } : device,
                ),
              })
            }
          />
        )}

        {activeDevice && (
          <LayoutSection
            device={activeDevice}
            screenshot={activeScreenshot}
            onUpdateDevice={(updates) =>
              updateActiveScreenshot({
                devices: activeScreenshot.devices.map((device) =>
                  device.id === activeDevice.id ? { ...device, ...updates } : device,
                ),
              })
            }
            onUpdateScreenshot={updateActiveScreenshot}
            savedColors={activeProject.savedColors}
            onSaveColor={addSavedColor}
            onRemoveColor={removeSavedColor}
          />
        )}

        <ContentSection
          screenshot={activeScreenshot}
          onUpdateScreenshot={updateActiveScreenshot}
          headlineFontSize={headlineFontSize}
          subheadlineFontSize={subheadlineFontSize}
          onHeadlineSizeChange={setHeadlineFontSize}
          onSubheadlineSizeChange={setSubheadlineFontSize}
          onOpenFontPicker={setFontPickerTarget}
          savedColors={activeProject.savedColors}
          onSaveColor={addSavedColor}
          onRemoveColor={removeSavedColor}
        />

        <BackgroundSection
          screenshot={activeScreenshot}
          gradientPresets={gradientPresets}
          onUpdateScreenshot={updateActiveScreenshot}
          savedColors={activeProject.savedColors}
          onSaveColor={addSavedColor}
          onRemoveColor={removeSavedColor}
        />
      </div>
    </aside>
  );
};
