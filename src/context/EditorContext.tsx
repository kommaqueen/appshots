import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type {
  DeviceSpec,
  DeviceColor,
  DeviceInstance,
  ExportSize,
  Screenshot,
  ImageOverlay,
  TextBox,
  ElementType,
  FontPickerTarget,
  ShadowConfig,
  Project,
  SelectedElement,
} from "../types";
import { devices, exportSizes, gradientPresets } from "../constants";
import { exportScreenshots } from "../lib/export-utils";
import {
  Y_ANCHOR_BY_ELEMENT_TYPE,
  snapToCenterPercent,
} from "../lib/alignment-guides";
import {
  cloneDeviceInstance,
  createDeviceInstance,
  ensureDeviceInstances,
  getDeviceColorById,
  getDeviceSpecById,
} from "../lib/device-instances";
import {
  loadPersistedState,
  useEditorPersistence,
  clearPersistedState,
} from "../lib/useLocalStorage";

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

/** Max number of colors kept in a project's saved-color palette */
const MAX_SAVED_COLORS = 24;

/** Max number of undo/redo steps kept per screenshot */
const MAX_HISTORY = 3;

/** Idle time after the last edit before a screenshot's history snapshot commits */
const HISTORY_DEBOUNCE_MS = 700;

type ScreenshotHistoryEntry = { undo: Screenshot[]; redo: Screenshot[] };

interface EditorContextType {
  // Project state
  projects: Project[];
  activeProjectId: string;
  activeProject: Project;
  createProject: (name: string) => void;
  renameProject: (id: string, name: string) => void;
  deleteProject: (id: string) => void;
  switchProject: (id: string) => void;
  addSavedColor: (color: string) => void;
  removeSavedColor: (color: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;

  // State
  fontPickerTarget: FontPickerTarget | null;
  setFontPickerTarget: (target: FontPickerTarget | null) => void;
  isStarModalOpen: boolean;
  setIsStarModalOpen: (open: boolean) => void;
  isLeftSidebarCollapsed: boolean;
  setIsLeftSidebarCollapsed: (collapsed: boolean) => void;
  isRightSidebarCollapsed: boolean;
  setIsRightSidebarCollapsed: (collapsed: boolean) => void;
  selectedDeviceId: string;
  setSelectedDeviceId: (id: string) => void;
  selectedColorId: string;
  setSelectedColorId: (id: string) => void;
  exportSizeId: string;
  setExportSizeId: (id: string) => void;
  flattenAlpha: boolean;
  setFlattenAlpha: (flatten: boolean) => void;
  screenshots: Screenshot[];
  setScreenshots: (screenshots: Screenshot[]) => void;
  activeScreenshotId: string;
  setActiveScreenshotId: (id: string) => void;
  selectedElement: SelectedElement | null;
  setSelectedElement: (element: SelectedElement | null) => void;
  isDragging: boolean;
  draggedElementHeightPercent: number;
  headlineFontSize: number;
  setHeadlineFontSize: (size: number) => void;
  subheadlineFontSize: number;
  setSubheadlineFontSize: (size: number) => void;
  previewDimensions: { width: number; height: number };
  setPreviewDimensions: (dim: { width: number; height: number }) => void;

  // Refs
  previewRef: React.RefObject<HTMLDivElement | null>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  canvasContainerRef: React.RefObject<HTMLDivElement | null>;
  overlayImageInputRef: React.RefObject<HTMLInputElement | null>;

  // Derived
  selectedDevice: DeviceSpec;
  selectedColor: DeviceColor;
  activeScreenshot: Screenshot;
  activeDevice: DeviceInstance | undefined;
  exportSize: ExportSize;

  // Actions
  updateActiveScreenshot: (updates: Partial<Screenshot>) => void;
  addScreenshot: () => void;
  removeScreenshot: (id: string) => void;
  moveScreenshotLeft: (id: string) => void;
  moveScreenshotRight: (id: string) => void;
  handleElementMouseDown: (
    e: React.MouseEvent,
    type: ElementType,
    screenshotId: string,
    id?: string,
  ) => void;
  handleElementMouseMove: (e: MouseEvent) => void;
  handleElementMouseUp: () => void;
  addTextBox: () => void;
  removeTextBox: (textBoxId: string) => void;
  updateTextBox: (
    textBoxId: string,
    updates: Partial<Omit<TextBox, "id">>,
  ) => void;
  addOverlayImage: (file: File) => void;
  removeOverlayImage: (imageId: string) => void;
  updateOverlayImageSize: (imageId: string, widthPercent: number) => void;
  updateOverlayImageLayer: (imageId: string, layer: "behind" | "front") => void;
  updateOverlayImageRotation: (imageId: string, rotation: number) => void;
  updateOverlayImageShadow: (
    imageId: string,
    shadow: Partial<ShadowConfig>,
  ) => void;
  addDevice: () => void;
  selectDevice: (deviceId: string) => void;
  removeDevice: (deviceId: string) => void;
  bringDeviceForward: (deviceId: string) => void;
  sendDeviceBackward: (deviceId: string) => void;
  bringImageForward: (imageId: string) => void;
  sendImageBackward: (imageId: string) => void;
  bringImageToFront: (imageId: string) => void;
  sendImageToBack: (imageId: string) => void;
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  removeDeviceImage: (deviceId: string) => void;
  handleExport: () => void;
  handleExportSingle: (screenshotId: string) => void;
  getBackgroundStyle: (screenshot: Screenshot) => string;
  resetEditor: () => void;
}

const EditorContext = createContext<EditorContextType | undefined>(undefined);

type LegacyScreenshotFields = {
  screenshotSrc?: string | null;
  deviceScale?: number;
  deviceOffsetY?: number;
  deviceRotation?: number;
  deviceShadow?: ShadowConfig;
  deviceStyle?: "flat" | "3d";
  device3dRotateY?: number;
  device3dRotateX?: number;
  fontFamily?: string;
  textColor?: string;
};

// Default screenshot for new editors
const createDefaultScreenshot = (
  defaultDeviceId: string = devices[0].id,
  defaultColorId: string = devices[0].colors[0].id,
): Screenshot => {
  const defaultDevice = createDeviceInstance({
    deviceId: defaultDeviceId,
    colorId: defaultColorId,
  });

  return {
    id: generateId(),
    headline: "Showcase Your App",
    subheadline:
      "Create stunning App Store screenshots in minutes. Customizable templates, devices, and backgrounds.",
    subheadlineVisible: true,
    backgroundColor: "#8b5cf6",
    backgroundMode: "solid",
    gradientPresetId: null,
    headlineTextColor: "#ffffff",
    subheadlineTextColor: "#ffffff",
    headlineX: 50,
    headlineY: 10,
    headlineWidth: 80,
    subheadlineX: 50,
    subheadlineY: 18,
    subheadlineWidth: 80,
    headlineFontFamily: "Inter",
    subheadlineFontFamily: "Inter",
    overlayImages: [],
    textBoxes: [],
    devices: [defaultDevice],
    activeDeviceId: defaultDevice.id,
  };
};

const normalizeScreenshot = (
  screenshot: Partial<Screenshot> & LegacyScreenshotFields,
  fallbackDeviceId: string,
  fallbackColorId: string,
): Screenshot => {
  const {
    screenshotSrc: _legacyScreenshotSrc,
    deviceScale: _legacyDeviceScale,
    deviceOffsetY: _legacyDeviceOffsetY,
    deviceRotation: _legacyDeviceRotation,
    deviceShadow: _legacyDeviceShadow,
    deviceStyle: _legacyDeviceStyle,
    device3dRotateY: _legacyDevice3dRotateY,
    device3dRotateX: _legacyDevice3dRotateX,
    fontFamily: legacyFontFamily,
    textColor: legacyTextColor,
    ...rest
  } = screenshot;
  const baseScreenshot = createDefaultScreenshot(fallbackDeviceId, fallbackColorId);
  const { devices: deviceInstances, activeDeviceId } = ensureDeviceInstances(
    screenshot,
    fallbackDeviceId,
    fallbackColorId,
  );

  return {
    ...baseScreenshot,
    ...rest,
    overlayImages: screenshot.overlayImages ?? [],
    textBoxes: screenshot.textBoxes ?? [],
    devices: deviceInstances,
    activeDeviceId,
    subheadlineVisible: screenshot.subheadlineVisible ?? true,
    headlineFontFamily:
      screenshot.headlineFontFamily ?? legacyFontFamily ?? baseScreenshot.headlineFontFamily,
    subheadlineFontFamily:
      screenshot.subheadlineFontFamily ?? legacyFontFamily ?? baseScreenshot.subheadlineFontFamily,
    headlineTextColor:
      screenshot.headlineTextColor ?? legacyTextColor ?? baseScreenshot.headlineTextColor,
    subheadlineTextColor:
      screenshot.subheadlineTextColor ?? legacyTextColor ?? baseScreenshot.subheadlineTextColor,
  };
};

const normalizeProject = (project: Project): Project => {
  const fallbackDeviceId = project.selectedDeviceId ?? devices[0].id;
  const fallbackColorId =
    project.selectedColorId ?? getDeviceSpecById(fallbackDeviceId).colors[0].id;
  const normalizedScreenshots = project.screenshots.map((screenshot) =>
    normalizeScreenshot(screenshot, fallbackDeviceId, fallbackColorId),
  );

  return {
    ...project,
    selectedDeviceId: fallbackDeviceId,
    selectedColorId: fallbackColorId,
    screenshots: normalizedScreenshots,
    activeScreenshotId:
      normalizedScreenshots.find((s) => s.id === project.activeScreenshotId)?.id ??
      normalizedScreenshots[0].id,
    savedColors: project.savedColors ?? [],
  };
};

// Create a default project
const createDefaultProject = (name: string = "My Project"): Project => {
  const defaultDeviceId = devices[0].id;
  const defaultColorId = devices[0].colors[0].id;
  const defaultScreenshot = createDefaultScreenshot(defaultDeviceId, defaultColorId);
  return {
    id: generateId(),
    name,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    screenshots: [defaultScreenshot],
    selectedDeviceId: defaultDeviceId,
    selectedColorId: defaultColorId,
    exportSizeId: exportSizes[0].id,
    activeScreenshotId: defaultScreenshot.id,
    headlineFontSize: 72,
    subheadlineFontSize: 42,
    savedColors: [],
  };
};

// Load persisted state once on module load
const persistedState = loadPersistedState();

// Initialize projects from persisted state or create default
const getInitialProjects = (): Project[] => {
  if (persistedState?.projects && persistedState.projects.length > 0) {
    return persistedState.projects.map(normalizeProject);
  }
  return [createDefaultProject()];
};

const getInitialActiveProjectId = (projects: Project[]): string => {
  if (persistedState?.activeProjectId) {
    // Verify the project exists
    const exists = projects.some((p) => p.id === persistedState.activeProjectId);
    if (exists) return persistedState.activeProjectId;
  }
  return projects[0]?.id || generateId();
};

export const EditorProvider = ({ children }: { children: ReactNode }) => {
  // Project state
  const [projects, setProjects] = useState<Project[]>(getInitialProjects);
  const [activeProjectId, setActiveProjectId] = useState(() =>
    getInitialActiveProjectId(projects),
  );

  // Get active project
  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0];

  // Initialize state from persisted values or defaults
  const [fontPickerTarget, setFontPickerTarget] = useState<FontPickerTarget | null>(
    null,
  );
  const [isStarModalOpen, setIsStarModalOpen] = useState(false);
  const [flattenAlpha, setFlattenAlpha] = useState(true);
  const [isLeftSidebarCollapsed, setIsLeftSidebarCollapsed] = useState(
    persistedState?.uiPreferences?.leftSidebarCollapsed ?? false,
  );
  const [isRightSidebarCollapsed, setIsRightSidebarCollapsed] = useState(
    persistedState?.uiPreferences?.rightSidebarCollapsed ?? false,
  );
  const [selectedDeviceId, setSelectedDeviceIdState] = useState(
    activeProject.selectedDeviceId,
  );
  const [selectedColorId, setSelectedColorIdState] = useState(
    activeProject.selectedColorId,
  );
  const [exportSizeId, setExportSizeIdState] = useState(
    activeProject.exportSizeId,
  );
  const [screenshots, setScreenshotsState] = useState<Screenshot[]>(
    activeProject.screenshots,
  );
  const [activeScreenshotId, setActiveScreenshotIdState] = useState(
    activeProject.activeScreenshotId,
  );
  const [headlineFontSize, setHeadlineFontSizeState] = useState(
    activeProject.headlineFontSize,
  );
  const [subheadlineFontSize, setSubheadlineFontSizeState] = useState(
    activeProject.subheadlineFontSize,
  );

  const [selectedElement, setSelectedElement] = useState<SelectedElement | null>(
    null,
  );

  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const dragStartElementPos = useRef({ x: 0, y: 0 });
  const dragContainerSize = useRef({ width: 0, height: 0 });
  const dragElementHeightPercent = useRef(0);
  const [draggedElementHeightPercent, setDraggedElementHeightPercent] =
    useState(0);
  const rafId = useRef<number | null>(null);
  const pendingUpdate = useRef<{ x: number; y: number } | null>(null);

  const overlayImageInputRef = useRef<HTMLInputElement>(null);

  const [previewDimensions, setPreviewDimensions] = useState({
    width: 0,
    height: 0,
  });

  const previewRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Sync project state when local state changes
  const updateProjectState = useCallback(() => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProjectId
          ? {
              ...p,
              screenshots,
              selectedDeviceId,
              selectedColorId,
              exportSizeId,
              activeScreenshotId,
              headlineFontSize,
              subheadlineFontSize,
              updatedAt: Date.now(),
            }
          : p,
      ),
    );
  }, [
    activeProjectId,
    screenshots,
    selectedDeviceId,
    selectedColorId,
    exportSizeId,
    activeScreenshotId,
    headlineFontSize,
    subheadlineFontSize,
  ]);

  // Update project whenever state changes
  useEffect(() => {
    updateProjectState();
  }, [updateProjectState]);

  // Auto-save projects to localStorage
  useEditorPersistence({
    projects,
    activeProjectId,
    leftSidebarCollapsed: isLeftSidebarCollapsed,
    rightSidebarCollapsed: isRightSidebarCollapsed,
  });

  // Wrapper functions that update both local state and project
  const setSelectedDeviceId = (id: string) => {
    setSelectedDeviceIdState(id);
    const nextColorId = getDeviceColorById(id, selectedColorId).id;
    setSelectedColorIdState(nextColorId);
    setScreenshotsState((prev) =>
      prev.map((screenshot) =>
        screenshot.id === activeScreenshotId
          ? {
              ...screenshot,
              devices: screenshot.devices.map((device) =>
                device.id === screenshot.activeDeviceId
                  ? { ...device, deviceId: id, colorId: nextColorId }
                  : device,
              ),
            }
          : screenshot,
      ),
    );
  };
  const setSelectedColorId = (id: string) => {
    setSelectedColorIdState(id);
    setScreenshotsState((prev) =>
      prev.map((screenshot) =>
        screenshot.id === activeScreenshotId
          ? {
              ...screenshot,
              devices: screenshot.devices.map((device) =>
                device.id === screenshot.activeDeviceId
                  ? { ...device, colorId: id }
                  : device,
              ),
            }
          : screenshot,
      ),
    );
  };
  const setExportSizeId = (id: string) => {
    setExportSizeIdState(id);
  };
  const setScreenshots = (newScreenshots: Screenshot[]) => {
    setScreenshotsState(newScreenshots);
  };
  const setActiveScreenshotId = (id: string) => {
    setActiveScreenshotIdState(id);
  };
  const setHeadlineFontSize = (size: number) => {
    setHeadlineFontSizeState(size);
  };
  const setSubheadlineFontSize = (size: number) => {
    setSubheadlineFontSizeState(size);
  };

  // Project management functions
  const createProject = (name: string) => {
    const newProject = createDefaultProject(name);
    setProjects((prev) => [...prev, newProject]);
    switchProject(newProject.id);
  };

  const renameProject = (id: string, name: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, name, updatedAt: Date.now() } : p,
      ),
    );
  };

  const deleteProject = (id: string) => {
    // Don't delete the last project
    if (projects.length <= 1) return;

    setProjects((prev) => prev.filter((p) => p.id !== id));

    // If deleting active project, switch to another
    if (id === activeProjectId) {
      const remaining = projects.filter((p) => p.id !== id);
      if (remaining.length > 0) {
        switchProject(remaining[0].id);
      }
    }
  };

  const addSavedColor = (color: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProjectId) return p;
        if (p.savedColors.some((c) => c.toLowerCase() === color.toLowerCase())) {
          return p;
        }
        const next = [...p.savedColors, color];
        return {
          ...p,
          savedColors: next.slice(Math.max(0, next.length - MAX_SAVED_COLORS)),
        };
      }),
    );
  };

  const removeSavedColor = (color: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProjectId
          ? {
              ...p,
              savedColors: p.savedColors.filter(
                (c) => c.toLowerCase() !== color.toLowerCase(),
              ),
            }
          : p,
      ),
    );
  };

  const switchProject = (id: string) => {
    const project = projects.find((p) => p.id === id);
    if (!project) return;

    setActiveProjectId(id);
    setSelectedDeviceIdState(project.selectedDeviceId);
    setSelectedColorIdState(project.selectedColorId);
    setExportSizeIdState(project.exportSizeId);
    setScreenshotsState(project.screenshots);
    setActiveScreenshotIdState(project.activeScreenshotId);
    setHeadlineFontSizeState(project.headlineFontSize);
    setSubheadlineFontSizeState(project.subheadlineFontSize);
    setSelectedElement(null);
  };

  const selectedDevice =
    getDeviceSpecById(selectedDeviceId);
  const selectedColor =
    getDeviceColorById(selectedDevice.id, selectedColorId);
  const activeScreenshot =
    screenshots.find((s) => s.id === activeScreenshotId) || screenshots[0];
  const activeDevice =
    activeScreenshot.devices.find(
      (device) => device.id === activeScreenshot.activeDeviceId,
    ) || activeScreenshot.devices[0];
  const exportSize =
    exportSizes.find((s) => s.id === exportSizeId) || exportSizes[0];

  // Per-screenshot undo/redo history
  const [history, setHistory] = useState<Record<string, ScreenshotHistoryEntry>>({});
  const historyDebounceRef = useRef<{
    screenshotId: string;
    beforeSnapshot: Screenshot;
    timeoutId: ReturnType<typeof setTimeout>;
  } | null>(null);

  const commitPendingHistorySnapshot = useCallback(() => {
    const pending = historyDebounceRef.current;
    if (!pending) return;
    historyDebounceRef.current = null;
    setHistory((prev) => {
      const entry = prev[pending.screenshotId] ?? { undo: [], redo: [] };
      return {
        ...prev,
        [pending.screenshotId]: {
          undo: [...entry.undo, pending.beforeSnapshot].slice(-MAX_HISTORY),
          // A newly committed edit invalidates any previously available redo.
          redo: [],
        },
      };
    });
  }, []);

  const scheduleHistorySnapshot = useCallback(
    (screenshotId: string, beforeSnapshot: Screenshot) => {
      const pending = historyDebounceRef.current;
      if (pending?.screenshotId === screenshotId) {
        clearTimeout(pending.timeoutId);
        pending.timeoutId = setTimeout(commitPendingHistorySnapshot, HISTORY_DEBOUNCE_MS);
        return;
      }
      if (pending) commitPendingHistorySnapshot();
      historyDebounceRef.current = {
        screenshotId,
        beforeSnapshot,
        timeoutId: setTimeout(commitPendingHistorySnapshot, HISTORY_DEBOUNCE_MS),
      };
    },
    [commitPendingHistorySnapshot],
  );

  const updateScreenshotById = useCallback(
    (screenshotId: string, updates: Partial<Screenshot>) => {
      setScreenshotsState((prev) => {
        const before = prev.find((s) => s.id === screenshotId);
        if (before) scheduleHistorySnapshot(screenshotId, before);
        return prev.map((s) => (s.id === screenshotId ? { ...s, ...updates } : s));
      });
    },
    [scheduleHistorySnapshot],
  );

  // Resolves a screenshot's undo/redo stacks as of *right now*, folding in any
  // not-yet-committed debounced edit so undo/redo never act on stale history.
  const getEffectiveHistoryEntry = (screenshotId: string): ScreenshotHistoryEntry => {
    const base = history[screenshotId] ?? { undo: [], redo: [] };
    const pending = historyDebounceRef.current;
    if (pending?.screenshotId === screenshotId) {
      return {
        undo: [...base.undo, pending.beforeSnapshot].slice(-MAX_HISTORY),
        redo: [],
      };
    }
    return base;
  };

  const undo = useCallback(() => {
    // Read before clearing the pending edit, which this entry folds in
    const entry = getEffectiveHistoryEntry(activeScreenshotId);
    const pending = historyDebounceRef.current;
    if (pending?.screenshotId === activeScreenshotId) {
      clearTimeout(pending.timeoutId);
      historyDebounceRef.current = null;
    }
    if (entry.undo.length === 0) return;
    const current = screenshots.find((s) => s.id === activeScreenshotId);
    if (!current) return;
    const target = entry.undo[entry.undo.length - 1];

    setScreenshotsState((prev) =>
      prev.map((s) => (s.id === activeScreenshotId ? target : s)),
    );
    setHistory((prev) => ({
      ...prev,
      [activeScreenshotId]: {
        undo: entry.undo.slice(0, -1),
        redo: [...entry.redo, current].slice(-MAX_HISTORY),
      },
    }));
  }, [activeScreenshotId, screenshots, history]);

  const redo = useCallback(() => {
    const entry = history[activeScreenshotId];
    if (!entry || entry.redo.length === 0) return;
    const current = screenshots.find((s) => s.id === activeScreenshotId);
    if (!current) return;
    const target = entry.redo[entry.redo.length - 1];

    setScreenshotsState((prev) =>
      prev.map((s) => (s.id === activeScreenshotId ? target : s)),
    );
    setHistory((prev) => ({
      ...prev,
      [activeScreenshotId]: {
        redo: entry.redo.slice(0, -1),
        undo: [...entry.undo, current].slice(-MAX_HISTORY),
      },
    }));
  }, [activeScreenshotId, screenshots, history]);

  const effectiveActiveHistory = getEffectiveHistoryEntry(activeScreenshotId);
  const canUndo = effectiveActiveHistory.undo.length > 0;
  const canRedo = effectiveActiveHistory.redo.length > 0;

  const updateActiveScreenshot = useCallback(
    (updates: Partial<Screenshot>) => {
      updateScreenshotById(activeScreenshotId, updates);
    },
    [activeScreenshotId, updateScreenshotById],
  );

  useEffect(() => {
    if (!activeDevice) return;
    if (selectedDeviceId !== activeDevice.deviceId) {
      setSelectedDeviceIdState(activeDevice.deviceId);
    }
    if (selectedColorId !== activeDevice.colorId) {
      setSelectedColorIdState(activeDevice.colorId);
    }
    if (activeScreenshot.activeDeviceId !== activeDevice.id) {
      updateActiveScreenshot({ activeDeviceId: activeDevice.id });
    }
  }, [
    activeDevice,
    activeScreenshot.activeDeviceId,
    selectedColorId,
    selectedDeviceId,
    updateActiveScreenshot,
  ]);

  const addScreenshot = () => {
    const newScreenshot: Screenshot = {
      id: generateId(),
      headline: "New Screenshot",
      subheadline: "Add your description here",
      subheadlineVisible: activeScreenshot.subheadlineVisible,
      backgroundColor: activeScreenshot.backgroundColor,
      backgroundMode: activeScreenshot.backgroundMode,
      gradientPresetId: activeScreenshot.gradientPresetId,
      headlineTextColor: activeScreenshot.headlineTextColor,
      subheadlineTextColor: activeScreenshot.subheadlineTextColor,
      headlineX: 50,
      headlineY: 10,
      headlineWidth: 80,
      subheadlineX: 50,
      subheadlineY: 18,
      subheadlineWidth: 80,
      headlineFontFamily: activeScreenshot.headlineFontFamily,
      subheadlineFontFamily: activeScreenshot.subheadlineFontFamily,
      overlayImages: [],
      textBoxes: [],
      devices: activeScreenshot.devices.map((device) =>
        cloneDeviceInstance(device, { id: generateId() }),
      ),
      activeDeviceId: "",
    };
    newScreenshot.activeDeviceId = newScreenshot.devices[0]?.id ?? "";
    setScreenshots([...screenshots, newScreenshot]);
    setActiveScreenshotId(newScreenshot.id);
  };

  const handleElementMouseDown = (
    e: React.MouseEvent,
    type: ElementType,
    screenshotId: string,
    id?: string,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const targetElement = e.currentTarget as HTMLElement;
    const screenshotElement = targetElement.closest(
      "[data-screenshot-card='true']",
    );
    let containerHeight = 0;
    if (screenshotElement instanceof HTMLElement) {
      const rect = screenshotElement.getBoundingClientRect();
      dragContainerSize.current = { width: rect.width, height: rect.height };
      containerHeight = rect.height;
    } else if (previewRef.current) {
      const rect = previewRef.current.getBoundingClientRect();
      dragContainerSize.current = { width: rect.width, height: rect.height };
      containerHeight = rect.height;
    }

    if (containerHeight > 0) {
      const elementRect = targetElement.getBoundingClientRect();
      const heightPercent = (elementRect.height / containerHeight) * 100;
      dragElementHeightPercent.current = heightPercent;
      setDraggedElementHeightPercent(heightPercent);
    }

    const targetScreenshot =
      screenshots.find((screenshot) => screenshot.id === screenshotId) ??
      activeScreenshot;

    setIsDragging(true);
    setSelectedElement({ type, id, screenshotId });
    if (activeScreenshotId !== screenshotId) {
      setActiveScreenshotIdState(screenshotId);
    }
    dragStartPos.current = { x: e.clientX, y: e.clientY };

    if (type === "device" && id) {
      updateScreenshotById(screenshotId, { activeDeviceId: id });
      const device = targetScreenshot.devices.find((item) => item.id === id);
      if (device) {
        dragStartElementPos.current = { x: device.x, y: device.y };
      }
    } else if (type === "headline") {
      dragStartElementPos.current = {
        x: targetScreenshot.headlineX,
        y: targetScreenshot.headlineY,
      };
    } else if (type === "subheadline") {
      dragStartElementPos.current = {
        x: targetScreenshot.subheadlineX,
        y: targetScreenshot.subheadlineY,
      };
    } else if (type === "text" && id) {
      const textBox = targetScreenshot.textBoxes.find((box) => box.id === id);
      if (textBox) {
        dragStartElementPos.current = { x: textBox.x, y: textBox.y };
      }
    } else if (type === "image" && id) {
      const image = targetScreenshot.overlayImages.find((img) => img.id === id);
      if (image) {
        dragStartElementPos.current = { x: image.x, y: image.y };
      }
    }
  };

  const applyDragUpdate = useCallback(() => {
    if (!pendingUpdate.current || !selectedElement) return;

    const { x: newX, y: newY } = pendingUpdate.current;

    if (selectedElement.type === "headline") {
      updateScreenshotById(selectedElement.screenshotId, {
        headlineX: newX,
        headlineY: newY,
      });
    } else if (selectedElement.type === "subheadline") {
      updateScreenshotById(selectedElement.screenshotId, {
        subheadlineX: newX,
        subheadlineY: newY,
      });
    } else if (selectedElement.type === "text" && selectedElement.id) {
      const targetScreenshot = screenshots.find(
        (screenshot) => screenshot.id === selectedElement.screenshotId,
      );
      if (!targetScreenshot) return;

      updateScreenshotById(selectedElement.screenshotId, {
        textBoxes: targetScreenshot.textBoxes.map((box) =>
          box.id === selectedElement.id ? { ...box, x: newX, y: newY } : box,
        ),
      });
    } else if (selectedElement.type === "image" && selectedElement.id) {
      const targetScreenshot = screenshots.find(
        (screenshot) => screenshot.id === selectedElement.screenshotId,
      );
      if (!targetScreenshot) return;

      const updatedImages = targetScreenshot.overlayImages.map((img) =>
        img.id === selectedElement.id ? { ...img, x: newX, y: newY } : img,
      );
      updateScreenshotById(selectedElement.screenshotId, {
        overlayImages: updatedImages,
      });
    } else if (selectedElement.type === "device" && selectedElement.id) {
      const targetScreenshot = screenshots.find(
        (screenshot) => screenshot.id === selectedElement.screenshotId,
      );
      if (!targetScreenshot) return;

      const updatedDevices = targetScreenshot.devices.map((device) =>
        device.id === selectedElement.id ? { ...device, x: newX, y: newY } : device,
      );
      updateScreenshotById(selectedElement.screenshotId, {
        devices: updatedDevices,
      });
    }

    pendingUpdate.current = null;
    rafId.current = null;
  }, [screenshots, selectedElement, updateScreenshotById]);

  const handleElementMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || !selectedElement) return;

      const { width, height } = dragContainerSize.current;
      if (width === 0 || height === 0) return;

      const deltaX = ((e.clientX - dragStartPos.current.x) / width) * 100;
      const deltaY = ((e.clientY - dragStartPos.current.y) / height) * 100;

      const rawX = dragStartElementPos.current.x + deltaX;
      const rawY = dragStartElementPos.current.y + deltaY;

      const yAnchor = Y_ANCHOR_BY_ELEMENT_TYPE[selectedElement.type];
      const newX = snapToCenterPercent(rawX, 0, "center");
      const newY = snapToCenterPercent(
        rawY,
        dragElementHeightPercent.current,
        yAnchor,
      );

      pendingUpdate.current = { x: newX, y: newY };

      if (rafId.current === null) {
        rafId.current = requestAnimationFrame(applyDragUpdate);
      }
    },
    [isDragging, selectedElement, applyDragUpdate],
  );

  const handleElementMouseUp = useCallback(() => {
    setIsDragging(false);
    if (rafId.current !== null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
    if (pendingUpdate.current) {
      applyDragUpdate();
    }
  }, [applyDragUpdate]);

  // Set up global mouse listeners for dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleElementMouseMove);
      window.addEventListener("mouseup", handleElementMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleElementMouseMove);
      window.removeEventListener("mouseup", handleElementMouseUp);
    };
  }, [isDragging, handleElementMouseMove, handleElementMouseUp]);

  const addTextBox = () => {
    const newTextBox: TextBox = {
      id: generateId(),
      content: "New text",
      x: 50,
      // Stagger new boxes so they don't land exactly on top of each other
      y: 40 + (activeScreenshot.textBoxes.length % 6) * 6,
      width: 60,
      fontSize: 56,
      fontFamily: activeScreenshot.headlineFontFamily,
      color: activeScreenshot.headlineTextColor,
    };
    updateActiveScreenshot({
      textBoxes: [...activeScreenshot.textBoxes, newTextBox],
    });
    setSelectedElement({
      type: "text",
      id: newTextBox.id,
      screenshotId: activeScreenshot.id,
    });
  };

  const removeTextBox = (textBoxId: string) => {
    updateActiveScreenshot({
      textBoxes: activeScreenshot.textBoxes.filter(
        (box) => box.id !== textBoxId,
      ),
    });
    if (selectedElement?.type === "text" && selectedElement.id === textBoxId) {
      setSelectedElement(null);
    }
  };

  const updateTextBox = (
    textBoxId: string,
    updates: Partial<Omit<TextBox, "id">>,
  ) => {
    updateActiveScreenshot({
      textBoxes: activeScreenshot.textBoxes.map((box) =>
        box.id === textBoxId ? { ...box, ...updates } : box,
      ),
    });
  };

  const addOverlayImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        const img = new Image();
        img.onload = () => {
          const aspectRatio = img.width / img.height;
          const newImage: ImageOverlay = {
            id: generateId(),
            src: result,
            x: 50,
            y: 50,
            width: 30,
            height: 30 / aspectRatio,
            layer: "front",
            rotation: 0,
            shadow: {
              enabled: false,
              color: "#000000",
              blur: 20,
              offsetX: 0,
              offsetY: 10,
            },
          };
          updateActiveScreenshot({
            overlayImages: [...activeScreenshot.overlayImages, newImage],
          });
          setSelectedElement({
            type: "image",
            id: newImage.id,
            screenshotId: activeScreenshot.id,
          });
        };
        img.src = result;
      }
    };
    reader.readAsDataURL(file);
  };

  const removeOverlayImage = (imageId: string) => {
    const updatedImages = activeScreenshot.overlayImages.filter(
      (img) => img.id !== imageId,
    );
    updateActiveScreenshot({ overlayImages: updatedImages });
    if (
      selectedElement?.type === "image" &&
      selectedElement.screenshotId === activeScreenshot.id &&
      selectedElement.id === imageId
    ) {
      setSelectedElement(null);
    }
  };

  const updateOverlayImageSize = (imageId: string, widthPercent: number) => {
    const image = activeScreenshot.overlayImages.find(
      (img) => img.id === imageId,
    );
    if (!image) return;

    // Use current dimensions to maintain aspect ratio without reloading image
    const aspectRatio = image.width / image.height;

    const updatedImages = activeScreenshot.overlayImages.map((item) =>
      item.id === imageId
        ? {
            ...item,
            width: widthPercent,
            height: widthPercent / aspectRatio,
          }
        : item,
    );
    updateActiveScreenshot({ overlayImages: updatedImages });
  };

  const updateOverlayImageLayer = (
    imageId: string,
    layer: "behind" | "front",
  ) => {
    const updatedImages = activeScreenshot.overlayImages.map((item) =>
      item.id === imageId ? { ...item, layer } : item,
    );
    updateActiveScreenshot({ overlayImages: updatedImages });
  };

  const updateOverlayImageRotation = (imageId: string, rotation: number) => {
    const updatedImages = activeScreenshot.overlayImages.map((item) =>
      item.id === imageId ? { ...item, rotation } : item,
    );
    updateActiveScreenshot({ overlayImages: updatedImages });
  };

  const updateOverlayImageShadow = (
    imageId: string,
    shadow: Partial<ShadowConfig>,
  ) => {
    const updatedImages = activeScreenshot.overlayImages.map((item) =>
      item.id === imageId
        ? { ...item, shadow: { ...item.shadow, ...shadow } }
        : item,
    );
    updateActiveScreenshot({ overlayImages: updatedImages });
  };

  const bringImageForward = (imageId: string) => {
    const images = [...activeScreenshot.overlayImages];
    const index = images.findIndex((img) => img.id === imageId);
    if (index !== -1 && index < images.length - 1) {
      const temp = images[index];
      images[index] = images[index + 1];
      images[index + 1] = temp;
      updateActiveScreenshot({ overlayImages: images });
    }
  };

  const sendImageBackward = (imageId: string) => {
    const images = [...activeScreenshot.overlayImages];
    const index = images.findIndex((img) => img.id === imageId);
    if (index > 0) {
      const temp = images[index];
      images[index] = images[index - 1];
      images[index - 1] = temp;
      updateActiveScreenshot({ overlayImages: images });
    }
  };

  const bringImageToFront = (imageId: string) => {
    const images = [...activeScreenshot.overlayImages];
    const index = images.findIndex((img) => img.id === imageId);
    if (index !== -1 && index < images.length - 1) {
      const [image] = images.splice(index, 1);
      images.push(image);
      updateActiveScreenshot({ overlayImages: images });
    }
  };

  const sendImageToBack = (imageId: string) => {
    const images = [...activeScreenshot.overlayImages];
    const index = images.findIndex((img) => img.id === imageId);
    if (index > 0) {
      const [image] = images.splice(index, 1);
      images.unshift(image);
      updateActiveScreenshot({ overlayImages: images });
    }
  };

  const addDevice = () => {
    const nextDevice = activeDevice
      ? cloneDeviceInstance(activeDevice, {
          id: generateId(),
          x: Math.min(activeDevice.x + 12, 88),
          y: Math.min(activeDevice.y + 4, 70),
        })
      : createDeviceInstance({
          deviceId: selectedDeviceId,
          colorId: selectedColorId,
        });

    updateActiveScreenshot({
      devices: [...activeScreenshot.devices, nextDevice],
      activeDeviceId: nextDevice.id,
    });
    setSelectedElement({
      type: "device",
      id: nextDevice.id,
      screenshotId: activeScreenshot.id,
    });
    setSelectedDeviceIdState(nextDevice.deviceId);
    setSelectedColorIdState(nextDevice.colorId);
  };

  const selectDevice = (deviceId: string) => {
    updateActiveScreenshot({ activeDeviceId: deviceId });
    setSelectedElement({
      type: "device",
      id: deviceId,
      screenshotId: activeScreenshot.id,
    });
  };

  const removeDevice = (deviceId: string) => {
    const nextDevices = activeScreenshot.devices.filter(
      (device) => device.id !== deviceId,
    );
    const nextActiveDeviceId =
      activeScreenshot.activeDeviceId === deviceId
        ? (nextDevices[nextDevices.length - 1]?.id ?? "")
        : activeScreenshot.activeDeviceId;

    updateActiveScreenshot({
      devices: nextDevices,
      activeDeviceId: nextActiveDeviceId,
    });

    if (
      selectedElement?.type === "device" &&
      selectedElement.screenshotId === activeScreenshot.id &&
      selectedElement.id === deviceId
    ) {
      setSelectedElement(
        nextActiveDeviceId
          ? {
              type: "device",
              id: nextActiveDeviceId,
              screenshotId: activeScreenshot.id,
            }
          : null,
      );
    }
  };

  const bringDeviceForward = (deviceId: string) => {
    const nextDevices = [...activeScreenshot.devices];
    const index = nextDevices.findIndex((device) => device.id === deviceId);
    if (index !== -1 && index < nextDevices.length - 1) {
      const temp = nextDevices[index];
      nextDevices[index] = nextDevices[index + 1];
      nextDevices[index + 1] = temp;
      updateActiveScreenshot({ devices: nextDevices });
    }
  };

  const sendDeviceBackward = (deviceId: string) => {
    const nextDevices = [...activeScreenshot.devices];
    const index = nextDevices.findIndex((device) => device.id === deviceId);
    if (index > 0) {
      const temp = nextDevices[index];
      nextDevices[index] = nextDevices[index - 1];
      nextDevices[index - 1] = temp;
      updateActiveScreenshot({ devices: nextDevices });
    }
  };

  const removeScreenshot = (id: string) => {
    if (screenshots.length <= 1) return;
    const newScreenshots = screenshots.filter((s) => s.id !== id);
    setScreenshots(newScreenshots);
    if (activeScreenshotId === id) {
      setActiveScreenshotId(newScreenshots[0].id);
    }
    if (historyDebounceRef.current?.screenshotId === id) {
      clearTimeout(historyDebounceRef.current.timeoutId);
      historyDebounceRef.current = null;
    }
    setHistory((prev) => {
      if (!(id in prev)) return prev;
      const { [id]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const moveScreenshotLeft = (id: string) => {
    const index = screenshots.findIndex((s) => s.id === id);
    if (index > 0) {
      const newScreenshots = [...screenshots];
      const temp = newScreenshots[index];
      newScreenshots[index] = newScreenshots[index - 1];
      newScreenshots[index - 1] = temp;
      setScreenshots(newScreenshots);
    }
  };

  const moveScreenshotRight = (id: string) => {
    const index = screenshots.findIndex((s) => s.id === id);
    if (index !== -1 && index < screenshots.length - 1) {
      const newScreenshots = [...screenshots];
      const temp = newScreenshots[index];
      newScreenshots[index] = newScreenshots[index + 1];
      newScreenshots[index + 1] = temp;
      setScreenshots(newScreenshots);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !activeDevice) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        updateActiveScreenshot({
          devices: activeScreenshot.devices.map((device) =>
            device.id === activeDevice.id
              ? { ...device, screenshotSrc: result }
              : device,
          ),
        });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const removeDeviceImage = (deviceId: string) => {
    updateActiveScreenshot({
      devices: activeScreenshot.devices.map((device) =>
        device.id === deviceId ? { ...device, screenshotSrc: null } : device,
      ),
    });
  };

  const getBackgroundStyle = (screenshot: Screenshot) => {
    if (screenshot.backgroundMode === "gradient") {
      const preset =
        gradientPresets.find((p) => p.id === screenshot.gradientPresetId) ??
        gradientPresets[0];
      return `linear-gradient(180deg, ${preset.from}, ${preset.to})`;
    }
    return screenshot.backgroundColor;
  };

  const handleExport = () => {
    void exportScreenshots({
      screenshots,
      exportSize,
      previewDimensions,
      headlineFontSize,
      subheadlineFontSize,
      flattenAlpha,
    });
    setIsStarModalOpen(true);
  };

  const handleExportSingle = (screenshotId: string) => {
    const screenshot = screenshots.find((s) => s.id === screenshotId);
    if (!screenshot) return;
    void exportScreenshots({
      screenshots: [screenshot],
      exportSize,
      previewDimensions,
      headlineFontSize,
      subheadlineFontSize,
      flattenAlpha,
    });
    setIsStarModalOpen(true);
  };

  /**
   * Resets the editor to default state and clears localStorage
   */
  const resetEditor = () => {
    clearPersistedState();
    const defaultProject = createDefaultProject();
    setProjects([defaultProject]);
    setActiveProjectId(defaultProject.id);
    setSelectedDeviceIdState(defaultProject.selectedDeviceId);
    setSelectedColorIdState(defaultProject.selectedColorId);
    setExportSizeIdState(defaultProject.exportSizeId);
    setScreenshotsState(defaultProject.screenshots);
    setActiveScreenshotIdState(defaultProject.activeScreenshotId);
    setHeadlineFontSizeState(defaultProject.headlineFontSize);
    setSubheadlineFontSizeState(defaultProject.subheadlineFontSize);
    setSelectedElement(null);
    setIsStarModalOpen(false);
  };

  return (
    <EditorContext.Provider
      value={{
        // Project state
        projects,
        activeProjectId,
        activeProject,
        createProject,
        renameProject,
        deleteProject,
        switchProject,
        addSavedColor,
        removeSavedColor,
        undo,
        redo,
        canUndo,
        canRedo,

        fontPickerTarget,
        setFontPickerTarget,
        isStarModalOpen,
        setIsStarModalOpen,
        isLeftSidebarCollapsed,
        setIsLeftSidebarCollapsed,
        isRightSidebarCollapsed,
        setIsRightSidebarCollapsed,
        selectedDeviceId,
        setSelectedDeviceId,
        selectedColorId,
        setSelectedColorId,
        exportSizeId,
        setExportSizeId,
        flattenAlpha,
        setFlattenAlpha,
        screenshots,
        setScreenshots,
        activeScreenshotId,
        setActiveScreenshotId,
        selectedElement,
        setSelectedElement,
        isDragging,
        draggedElementHeightPercent,
        headlineFontSize,
        setHeadlineFontSize,
        subheadlineFontSize,
        setSubheadlineFontSize,
        previewDimensions,
        setPreviewDimensions,
        previewRef,
        fileInputRef,
        canvasContainerRef,
        overlayImageInputRef,
        selectedDevice,
        selectedColor,
        activeScreenshot,
        activeDevice,
        exportSize,
        updateActiveScreenshot,
        addScreenshot,
        removeScreenshot,
        moveScreenshotLeft,
        moveScreenshotRight,
        handleElementMouseDown,
        handleElementMouseMove,
        handleElementMouseUp,
        addTextBox,
        removeTextBox,
        updateTextBox,
        addOverlayImage,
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
        bringImageToFront,
        sendImageToBack,
        handleFileUpload,
        removeDeviceImage,
        handleExport,
        handleExportSingle,
        getBackgroundStyle,
        resetEditor,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
};

export const useEditor = () => {
  const context = useContext(EditorContext);
  if (context === undefined) {
    throw new Error("useEditor must be used within an EditorProvider");
  }
  return context;
};
