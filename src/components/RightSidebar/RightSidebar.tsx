/**
 * RightSidebar Component
 *
 * Main sidebar containing position presets, layout, content, appearance, and overlay image controls.
 *
 * Features:
 * - Position presets for quick device positioning
 * - Device layout controls (size, position, rotation, shadow)
 * - Text content editors (headline, subheadline)
 * - Appearance settings (background, colors, fonts)
 * - Overlay image management
 */

import { PanelRightClose, PanelRightOpen } from "lucide-react";
import { useEditor } from "../../context/EditorContext";
import { gradientPresets } from "../../constants";
import { DeviceInstancesSection } from "./DeviceInstancesSection";
import { ScreenshotImageSection } from "./ScreenshotImageSection";
import { PositionPresets } from "./PositionPresets";
import { LayoutSection } from "./LayoutSection";
import { ContentSection } from "./ContentSection";
import { AppearanceSection } from "./AppearanceSection";
import { LayersSection } from "./LayersSection";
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
    headlineFontSize,
    setHeadlineFontSize,
    subheadlineFontSize,
    setSubheadlineFontSize,
    setIsFontPickerOpen,
    fileInputRef,
    handleFileUpload,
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

        <ScreenshotImageSection
          device={activeDevice}
          fileInputRef={fileInputRef}
          onFileUpload={handleFileUpload}
        />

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

        <ContentSection
          screenshot={activeScreenshot}
          onUpdateScreenshot={updateActiveScreenshot}
          headlineFontSize={headlineFontSize}
          subheadlineFontSize={subheadlineFontSize}
          onHeadlineSizeChange={setHeadlineFontSize}
          onSubheadlineSizeChange={setSubheadlineFontSize}
        />

        <AppearanceSection
          screenshot={activeScreenshot}
          gradientPresets={gradientPresets}
          onUpdateScreenshot={updateActiveScreenshot}
          onOpenFontPicker={() => setIsFontPickerOpen(true)}
          savedColors={activeProject.savedColors}
          onSaveColor={addSavedColor}
          onRemoveColor={removeSavedColor}
        />
      </div>
    </aside>
  );
};
