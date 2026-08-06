/**
 * TitleBar Component
 *
 * Renders a macOS-style window title bar with traffic-light buttons
 * (close/minimize/zoom). Used by the desktop ("macOS Window") device kind
 * in place of the phone/tablet camera cutout.
 */

import type { DeviceColor } from "../../types";

interface TitleBarProps {
  /** Device color configuration — `frame` is used as the title bar background */
  color: DeviceColor;
}

const TRAFFIC_LIGHT_COLORS = ["#FF5F57", "#FFBD2E", "#28C840"];

/**
 * TitleBar - macOS window chrome title bar with traffic lights
 */
export const TitleBar = ({ color }: TitleBarProps) => (
  <div
    className="relative w-full flex items-center shrink-0"
    style={{
      height: "6%",
      background: color.frame,
      gap: "1.4%",
      paddingLeft: "3%",
    }}
  >
    {TRAFFIC_LIGHT_COLORS.map((dotColor) => (
      <span
        key={dotColor}
        className="rounded-full"
        style={{ width: "1.6%", aspectRatio: "1", background: dotColor }}
      />
    ))}
  </div>
);
