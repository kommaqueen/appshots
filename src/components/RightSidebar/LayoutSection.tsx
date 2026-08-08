/**
 * LayoutSection Component
 *
 * Device layout and sizing controls including 2D/3D style toggle.
 */

import type { DeviceInstance, Screenshot, ShadowConfig } from "../../types";
import { SidebarSection } from "./SidebarSection";
import { RangeSlider } from "./RangeSlider";
import { ShadowControls } from "./ShadowControls";
import { Toggle } from "./Toggle";
import { SLIDER_RANGES, STYLES } from "./constants";
import { getDeviceSpecById } from "../../lib/device-instances";

interface LayoutSectionProps {
  /** Active device data */
  device: DeviceInstance;
  /** Active screenshot for text width controls */
  screenshot: Screenshot;
  /** Update device handler */
  onUpdateDevice: (updates: Partial<DeviceInstance>) => void;
  /** Update screenshot handler */
  onUpdateScreenshot: (updates: Partial<Screenshot>) => void;
  /** Saved colors available for reuse */
  savedColors: string[];
  /** Saves a color to the palette */
  onSaveColor: (color: string) => void;
  /** Removes a color from the palette */
  onRemoveColor: (color: string) => void;
}

/**
 * LayoutSection - Device and text layout controls
 *
 * Contains sliders for device size, position, rotation,
 * device style toggle (flat/3D), 3D rotation sliders,
 * text sizes, and shadow settings.
 */
export const LayoutSection = ({
  device,
  screenshot,
  onUpdateDevice,
  onUpdateScreenshot,
  savedColors,
  onSaveColor,
  onRemoveColor,
}: LayoutSectionProps) => {
  const handleShadowUpdate = (updates: Partial<ShadowConfig>) => {
    onUpdateDevice({
      shadow: { ...device.shadow, ...updates },
    });
  };

  const is3D = device.style === "3d";
  const isDesktop = getDeviceSpecById(device.deviceId).kind === "desktop";

  return (
    <SidebarSection title="Layout" collapsible>
      <div className="space-y-3">
        {/* Device Style Toggle */}
        <div>
          <label className="block text-xs text-gray-400 mb-2">
            Device Style
          </label>
          <div className="flex gap-1 p-0.5 bg-[#2a2a2a] rounded-lg">
            <button
              className={`${STYLES.modeButton} ${!is3D ? STYLES.modeButtonActive : STYLES.modeButtonInactive}`}
              onClick={() => onUpdateDevice({ style: "flat" })}
            >
              Flat
            </button>
            <button
              className={`${STYLES.modeButton} ${is3D ? STYLES.modeButtonActive : STYLES.modeButtonInactive}`}
              onClick={() => onUpdateDevice({ style: "3d" })}
            >
              3D
            </button>
          </div>
        </div>

        {isDesktop && (
          <Toggle
            label="Title Bar"
            enabled={device.titleBarVisible}
            onChange={(enabled) => onUpdateDevice({ titleBarVisible: enabled })}
          />
        )}

        <RangeSlider
          label="Device Size"
          value={device.scale}
          min={SLIDER_RANGES.deviceScale.min}
          max={SLIDER_RANGES.deviceScale.max}
          unit="%"
          onChange={(v) => onUpdateDevice({ scale: v })}
        />

        <RangeSlider
          label="Device Position"
          value={device.y}
          min={SLIDER_RANGES.devicePosition.min}
          max={SLIDER_RANGES.devicePosition.max}
          unit="%"
          onChange={(v) => onUpdateDevice({ y: v })}
        />

        {/* Show rotation for flat mode, 3D controls for 3D mode */}
        {is3D ? (
          <>
            <RangeSlider
              label="3D Rotate Y"
              value={device.rotateY}
              min={SLIDER_RANGES.device3dRotateY.min}
              max={SLIDER_RANGES.device3dRotateY.max}
              unit="°"
              onChange={(v) => onUpdateDevice({ rotateY: v })}
            />
            <RangeSlider
              label="3D Rotate X"
              value={device.rotateX}
              min={SLIDER_RANGES.device3dRotateX.min}
              max={SLIDER_RANGES.device3dRotateX.max}
              unit="°"
              onChange={(v) => onUpdateDevice({ rotateX: v })}
            />
          </>
        ) : (
          <RangeSlider
            label="Device Rotation"
            value={device.rotation}
            min={SLIDER_RANGES.deviceRotation.min}
            max={SLIDER_RANGES.deviceRotation.max}
            unit="°"
            onChange={(v) => onUpdateDevice({ rotation: v })}
          />
        )}

        <ShadowControls
          shadow={device.shadow}
          onToggle={() =>
            handleShadowUpdate({ enabled: !device.shadow.enabled })
          }
          onColorChange={(color) => handleShadowUpdate({ color })}
          onBlurChange={(blur) => handleShadowUpdate({ blur })}
          onOffsetYChange={(offsetY) => handleShadowUpdate({ offsetY })}
          savedColors={savedColors}
          onSaveColor={onSaveColor}
          onRemoveColor={onRemoveColor}
        />

        <label className="block">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-gray-400">Headline Width</span>
            <span className="text-xs text-neutral-400 font-medium">
              {screenshot.headlineWidth}%
            </span>
          </div>
          <input
            type="range"
            min={SLIDER_RANGES.textWidth.min}
            max={SLIDER_RANGES.textWidth.max}
            step={SLIDER_RANGES.textWidth.step}
            value={screenshot.headlineWidth}
            onChange={(e) =>
              onUpdateScreenshot({ headlineWidth: Number(e.target.value) })
            }
            className="w-full accent-white h-2 rounded-lg appearance-none cursor-pointer bg-[#2a2a2a]"
          />
        </label>

        <label className="block">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-gray-400">Subheadline Width</span>
            <span className="text-xs text-neutral-400 font-medium">
              {screenshot.subheadlineWidth}%
            </span>
          </div>
          <input
            type="range"
            min={SLIDER_RANGES.textWidth.min}
            max={SLIDER_RANGES.textWidth.max}
            step={SLIDER_RANGES.textWidth.step}
            value={screenshot.subheadlineWidth}
            onChange={(e) =>
              onUpdateScreenshot({ subheadlineWidth: Number(e.target.value) })
            }
            className="w-full accent-white h-2 rounded-lg appearance-none cursor-pointer bg-[#2a2a2a]"
          />
        </label>
      </div>
    </SidebarSection>
  );
};
