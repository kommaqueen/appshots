/**
 * ScreenshotImageSection Component
 *
 * Screenshot image upload control in its own sidebar section.
 */

import type { RefObject } from "react";
import { X } from "lucide-react";
import type { DeviceInstance } from "../../types";
import { SidebarSection } from "./SidebarSection";
import { STYLES } from "./constants";

interface ScreenshotImageSectionProps {
  device: DeviceInstance;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (deviceId: string) => void;
}

export const ScreenshotImageSection = ({
  device,
  fileInputRef,
  onFileUpload,
  onRemoveImage,
}: ScreenshotImageSectionProps) => (
  <SidebarSection title="Device Screen Image">
    <input
      ref={fileInputRef}
      type="file"
      accept="image/*"
      onChange={onFileUpload}
      className="hidden"
    />
    <div className="flex gap-2">
      <button
        onClick={() => fileInputRef.current?.click()}
        className={`${STYLES.uploadButton} flex-1`}
      >
        {device.screenshotSrc ? "Change Image" : "Upload Image"}
      </button>
      {device.screenshotSrc && (
        <button
          onClick={() => onRemoveImage(device.id)}
          className={`${STYLES.iconButtonDelete} flex items-center justify-center rounded-md bg-[#2a2a2a] hover:bg-[#333] px-2`}
          title="Remove image"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  </SidebarSection>
);
