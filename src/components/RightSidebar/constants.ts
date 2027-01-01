/**
 * RightSidebar Constants
 *
 * Style constants used across RightSidebar components.
 */

/**
 * CSS classes for consistent styling
 */
export const STYLES = {
  /** Sidebar container */
  sidebar:
    "w-96 shrink-0 border-l border-white/10 bg-[#141414] flex flex-col transition-[width] duration-200",

  /** Collapsed sidebar container */
  sidebarCollapsed:
    "w-10 shrink-0 border-l border-white/10 bg-[#141414] flex flex-col items-center transition-[width] duration-200",

  /** Header row with undo/redo and collapse toggle */
  header: "p-2 border-b border-white/10 flex items-center justify-between shrink-0",

  /** Collapse toggle / undo / redo button */
  collapseToggle:
    "p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:text-gray-400 disabled:hover:bg-transparent",

  /** Content wrapper */
  content: "flex-1 overflow-y-auto p-4 space-y-6",

  /** Section container */
  section: "rounded-lg bg-[#1e1e1e] p-3",

  /** Section title */
  sectionTitle:
    "text-xs font-medium text-gray-300 uppercase tracking-wider mb-3",

  /** Section content */
  sectionContent: "space-y-3",

  /** Label text */
  label: "text-xs text-gray-400",

  /** Small label text */
  labelSmall: "text-xs text-gray-500",

  /** Range slider */
  rangeSlider: "w-full mt-1 accent-white",

  /** Color input */
  colorInput: "w-full h-8 rounded-md cursor-pointer",

  /** Small color input */
  colorInputSmall: "w-6 h-6 rounded cursor-pointer",

  /** Toggle button container */
  toggle: "w-8 h-4 rounded-full transition-colors",

  /** Toggle button active */
  toggleActive: "bg-white",

  /** Toggle button inactive */
  toggleInactive: "bg-[#333]",

  /** Toggle knob */
  toggleKnob: "w-3 h-3 rounded-full bg-black transition-transform",

  /** Toggle knob active position */
  toggleKnobActive: "translate-x-4",

  /** Toggle knob inactive position */
  toggleKnobInactive: "translate-x-0.5",

  /** Mode button */
  modeButton: "flex-1 text-xs py-1.5 rounded-md",

  /** Mode button active */
  modeButtonActive: "bg-white text-black",

  /** Mode button inactive */
  modeButtonInactive: "bg-[#2a2a2a] text-gray-300",

  /** Upload button */
  uploadButton:
    "w-full bg-[#2a2a2a] hover:bg-[#333] text-gray-300 text-sm py-2 rounded-md transition-colors",

  /** Dropdown button */
  dropdownButton:
    "w-full flex items-center justify-between bg-[#2a2a2a] hover:bg-[#333] text-white text-sm rounded-md px-3 py-2 transition-colors border border-transparent hover:border-white/10 outline-none focus:ring-1 focus:ring-white",

  /** Gradient preset button */
  gradientButton: "h-6 rounded-md",

  /** Gradient preset active */
  gradientButtonActive: "ring-2 ring-white",

  /** Overlay item */
  overlayItem: "flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all",

  /** Overlay item active */
  overlayItemActive: "bg-white/10 ring-1 ring-white",

  /** Overlay item inactive */
  overlayItemInactive: "bg-[#2a2a2a] hover:bg-[#333]",

  /** Overlay thumbnail */
  overlayThumbnail: "w-10 h-10 object-cover rounded",

  /** Icon button */
  iconButton: "p-1 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed",

  /** Delete icon button */
  iconButtonDelete: "p-1 text-gray-400 hover:text-red-400",

  /** Properties panel */
  propertiesPanel: "p-3 bg-[#2a2a2a] rounded-lg border border-white/5 space-y-3 mt-2",

  /** Saved color swatch row */
  savedColorRow: "flex flex-wrap items-center gap-1.5 mt-1.5",

  /** Saved color swatch button */
  savedColorSwatch: "w-5 h-5 rounded-full border border-white/20 cursor-pointer",

  /** Saved color remove ("x") button */
  savedColorRemove:
    "absolute -top-1 -right-1 hidden group-hover:flex items-center justify-center w-3 h-3 rounded-full bg-black text-white",

  /** "Save current color" swatch button */
  savedColorAdd:
    "w-5 h-5 rounded-full border border-dashed border-white/30 text-gray-400 hover:text-white hover:border-white/60 flex items-center justify-center transition-colors",
} as const;

/**
 * Slider range configurations
 */
export const SLIDER_RANGES = {
  deviceScale: { min: 40, max: 90 },
  devicePosition: { min: 20, max: 60 },
  deviceRotation: { min: 0, max: 360 },
  headlineSize: { min: 32, max: 120 },
  subheadlineSize: { min: 20, max: 72 },
  textBoxSize: { min: 16, max: 200 },
  textBoxWidth: { min: 10, max: 120, step: 5 },
  textWidth: { min: 20, max: 120, step: 5 },
  shadowBlur: { min: 0, max: 100 },
  shadowOffset: { min: -50, max: 50 },
  imageSize: { min: 5, max: 100 },
  imageRotation: { min: 0, max: 360 },
  device3dRotateY: { min: -45, max: 45 },
  device3dRotateX: { min: -30, max: 30 },
} as const;
