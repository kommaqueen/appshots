/**
 * PlatformToggle Component
 *
 * Segmented control for switching between Mobile (iPhone/iPad/Samsung) and
 * Desktop (Mac) device/export-size pickers.
 */

import type { ExportPlatform } from "../../types";

interface PlatformToggleProps {
  platform: ExportPlatform;
  onChange: (platform: ExportPlatform) => void;
}

const OPTIONS: { id: ExportPlatform; label: string }[] = [
  { id: "mobile", label: "Mobile" },
  { id: "desktop", label: "Desktop" },
];

/**
 * PlatformToggle - Mobile / Desktop segmented switch
 */
export const PlatformToggle = ({ platform, onChange }: PlatformToggleProps) => (
  <div className="flex rounded-md bg-[#2a2a2a] p-1 gap-1">
    {OPTIONS.map((option) => (
      <button
        key={option.id}
        onClick={() => onChange(option.id)}
        className={`flex-1 rounded px-3 py-1.5 text-sm font-medium transition-colors ${
          platform === option.id
            ? "bg-white text-black"
            : "text-gray-300 hover:bg-[#333]"
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);
