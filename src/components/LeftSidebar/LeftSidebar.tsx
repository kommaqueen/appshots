/**
 * LeftSidebar Component
 *
 * Main sidebar containing project switcher, device selection and export options.
 *
 * Features:
 * - Project management (create, switch, rename, delete)
 * - Device model selection
 * - Device color selection
 * - Export size selection
 * - Export all screenshots button
 */

import { useEditor } from "../../context/EditorContext";
import { devices, exportSizes } from "../../constants";
import { SidebarHeader } from "./SidebarHeader";
import { DeviceSection } from "./DeviceSection";
import { ExportSection } from "./ExportSection";
import { PlatformToggle } from "./PlatformToggle";
import { ProjectSwitcher } from "../ProjectSwitcher";
import { STYLES } from "./constants";
import type { ExportPlatform } from "../../types";

/**
 * LeftSidebar - Main settings sidebar
 *
 * Provides controls for project management, device selection,
 * color options, and export functionality.
 *
 * @example
 * <LeftSidebar />
 */
export const LeftSidebar = () => {
  const {
    selectedDeviceId,
    setSelectedDeviceId,
    selectedColorId,
    setSelectedColorId,
    selectedDevice,
    exportSizeId,
    setExportSizeId,
    flattenAlpha,
    setFlattenAlpha,
    handleExport,
    screenshots,
    isLeftSidebarCollapsed,
    setIsLeftSidebarCollapsed,
  } = useEditor();

  // Handle device selection with default color
  const handleDeviceSelect = (deviceId: string, defaultColorId: string) => {
    setSelectedDeviceId(deviceId);
    setSelectedColorId(defaultColorId);
  };

  // Platform (Mobile/Desktop) is derived from the selected export size's
  // category — no separate persisted field, so switching projects/export
  // sizes elsewhere can't leave this toggle out of sync.
  const currentExportSize =
    exportSizes.find((size) => size.id === exportSizeId) ?? exportSizes[0];
  const platform: ExportPlatform = currentExportSize.category;
  const filteredDevices = devices.filter(
    (device) => (device.kind === "desktop") === (platform === "desktop"),
  );
  const filteredExportSizes = exportSizes.filter(
    (size) => size.category === platform,
  );

  const handlePlatformChange = (nextPlatform: ExportPlatform) => {
    if (nextPlatform === platform) return;
    const nextSize = exportSizes.find((size) => size.category === nextPlatform);
    if (nextSize) setExportSizeId(nextSize.id);

    // The currently selected device model also drives the active device
    // instance on the canvas (see setSelectedDeviceId in EditorContext) —
    // if it doesn't match the new platform, swap it so the canvas doesn't
    // keep showing a stale phone/tablet frame inside a desktop canvas (or
    // vice versa), and so "+ Add Device" defaults to the right kind.
    const isMismatched =
      (selectedDevice.kind === "desktop") !== (nextPlatform === "desktop");
    if (isMismatched) {
      const nextDevice = devices.find(
        (device) => (device.kind === "desktop") === (nextPlatform === "desktop"),
      );
      if (nextDevice) setSelectedDeviceId(nextDevice.id);
    }
  };

  return (
    <aside className={isLeftSidebarCollapsed ? STYLES.sidebarCollapsed : STYLES.sidebar}>
      <SidebarHeader
        collapsed={isLeftSidebarCollapsed}
        onToggleCollapse={() => setIsLeftSidebarCollapsed(!isLeftSidebarCollapsed)}
      />

      {!isLeftSidebarCollapsed && (
        <>
          {/* Project Switcher */}
          <div className="px-4 pb-4 border-b border-zinc-800">
            <ProjectSwitcher />
          </div>

          <div className={STYLES.content}>
            <PlatformToggle platform={platform} onChange={handlePlatformChange} />

            <DeviceSection
              devices={filteredDevices}
              selectedDeviceId={selectedDeviceId}
              selectedColorId={selectedColorId}
              selectedDevice={selectedDevice}
              onDeviceSelect={handleDeviceSelect}
              onColorSelect={setSelectedColorId}
            />

            <ExportSection
              exportSizes={filteredExportSizes}
              selectedSizeId={exportSizeId}
              screenshotCount={screenshots.length}
              flattenAlpha={flattenAlpha}
              onSizeSelect={setExportSizeId}
              onFlattenAlphaChange={setFlattenAlpha}
              onExport={handleExport}
            />
          </div>
        </>
      )}
    </aside>
  );
};
