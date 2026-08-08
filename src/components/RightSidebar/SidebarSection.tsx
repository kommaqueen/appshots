/**
 * SidebarSection Component
 *
 * Reusable section container with title, optionally collapsible.
 */

import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { STYLES } from "./constants";
import type { SidebarSectionProps } from "./types";

/**
 * SidebarSection - Titled section container
 *
 * @param props - Component props
 * @param props.title - Section heading
 * @param props.children - Section content
 * @param props.collapsible - Whether the title toggles the content's visibility
 *
 * @example
 * <SidebarSection title="Layout" collapsible>
 *   <RangeSlider ... />
 * </SidebarSection>
 */
export const SidebarSection = ({ title, children, collapsible = false }: SidebarSectionProps) => {
  const [isExpanded, setIsExpanded] = useState(true);

  if (!collapsible) {
    return (
      <section className={STYLES.section}>
        <h2 className={STYLES.sectionTitle}>{title}</h2>
        {children}
      </section>
    );
  }

  return (
    <section className={STYLES.section}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between"
      >
        <h2 className={STYLES.sectionTitle}>{title}</h2>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>
      {isExpanded && children}
    </section>
  );
};
