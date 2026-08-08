/**
 * SidebarHeader Component
 *
 * Header section with app title and description.
 */

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { STYLES } from "./constants";

interface SidebarHeaderProps {
  /** Whether the sidebar is collapsed to a narrow rail */
  collapsed: boolean;
  /** Toggles the collapsed state */
  onToggleCollapse: () => void;
}

/**
 * SidebarHeader - App title and tagline
 *
 * Displays the application name and brief description
 * at the top of the sidebar, plus a collapse/expand toggle.
 *
 * @example
 * <SidebarHeader collapsed={false} onToggleCollapse={() => {}} />
 */
export const SidebarHeader = ({ collapsed, onToggleCollapse }: SidebarHeaderProps) => {
  if (collapsed) {
    return (
      <div className="p-2">
        <button
          onClick={onToggleCollapse}
          className={STYLES.collapseToggle}
          aria-label="Expand sidebar"
          title="Expand sidebar"
        >
          <PanelLeftOpen size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className={STYLES.header}>
      <div>
        <h1 className="text-lg font-semibold">AppShots Editor</h1>
        <p className="text-xs text-gray-400 mt-1">
          Create App Store and Google Play screenshots
        </p>
      </div>
      <button
        onClick={onToggleCollapse}
        className={STYLES.collapseToggle}
        aria-label="Collapse sidebar"
        title="Collapse sidebar"
      >
        <PanelLeftClose size={16} />
      </button>
    </div>
  );
};
