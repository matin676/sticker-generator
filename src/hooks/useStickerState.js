import { useState, useCallback, useEffect, useRef } from "react";
import { PAPER_SIZES } from "../constants/paperSizes";
import { extractPresetConfig } from "../constants/presets";
import {
  STATE_STORAGE_KEY,
  PRESETS_STORAGE_KEY,
  safeReadStorage,
  safeWriteStorage,
  persistAppState,
} from "../utils/storage";

export const DEFAULT_STATE = {
  line1: "ITEM NAME:",
  line2: "STK-9100",
  priceText: "Rs.",
  priceAmount: "1450/-",
  paperSize: "a4-avery10",
  rows: 13,
  cols: 5,
  margin: 10,
  gap: 5,
  marginTopMm: 10.7,
  marginLeftMm: 7.2,
  gapXMm: 2.5,
  gapYMm: 0,
  showPerf: true,
  fontSize: 17,
  fontFamily: "Inter",
  fontWeight: 500,
  selection: null,
  textAlign: "center",
  textColor: "#1a1d23",
  bgColor: "#ffffff",
  logoUrl: "",
  logoSize: 20,
  logoPosition: "top",
  stickerWidthMm: 38.1,
  stickerHeightMm: 21.2,
  useCustomDimensions: false,
  skipRows: 0,
  autoFitText: true,
  printOffsetXMm: 0,
  printOffsetYMm: 0,
  printSkewDeg: 0,
  liteMotion: null,
  multiPageEnabled: false,
  activePageIndex: 0,
  pages: [
    { id: 1, line1: "ITEM NAME:", line2: "STK-9100", priceAmount: "1450/-" }
  ]
};

const VALID_TEXT_ALIGNS = new Set(["left", "center", "right"]);
const VALID_LOGO_POSITIONS = new Set(["top", "bottom", "left", "right"]);
const VALID_FONTS = new Set(["Inter", "Roboto", "Outfit", "Montserrat", "Courier New", "Georgia"]);
const AUTO_SAVE_DELAY_MS = 400;

const NUMERIC_BOUNDS = {
  rows: { min: 1, max: 50, integer: true },
  cols: { min: 1, max: 50, integer: true },
  margin: { min: 0, max: 100, integer: true },
  gap: { min: 0, max: 50, integer: true },
  fontSize: { min: 8, max: 72, integer: true },
  fontWeight: { min: 400, max: 800, integer: true },
  logoSize: { min: 10, max: 60, integer: true },
  stickerWidthMm: { min: 5, max: 300, integer: false },
  stickerHeightMm: { min: 5, max: 300, integer: false },
  marginTopMm: { min: 0, max: 200, integer: false },
  marginLeftMm: { min: 0, max: 200, integer: false },
  gapXMm: { min: 0, max: 100, integer: false },
  gapYMm: { min: 0, max: 100, integer: false },
  skipRows: { min: 0, max: 49, integer: true },
  printOffsetXMm: { min: -5, max: 5, integer: false },
  printOffsetYMm: { min: -5, max: 5, integer: false },
  printSkewDeg: { min: -1.5, max: 1.5, integer: false },
};

function createUniqueId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function sanitizePatch(prev, patch) {
  if (!patch || typeof patch !== "object") return {};
  const nextPatch = { ...patch };

  for (const [key, bounds] of Object.entries(NUMERIC_BOUNDS)) {
    if (key in nextPatch) {
      const raw = Number(nextPatch[key]);
      if (!Number.isFinite(raw)) {
        nextPatch[key] = prev[key];
      } else {
        const clamped = Math.min(bounds.max, Math.max(bounds.min, raw));
        nextPatch[key] = bounds.integer ? Math.round(clamped) : clamped;
      }
    }
  }

  if ("paperSize" in nextPatch && !(nextPatch.paperSize in PAPER_SIZES)) {
    nextPatch.paperSize = prev.paperSize;
  }
  if ("textAlign" in nextPatch && !VALID_TEXT_ALIGNS.has(nextPatch.textAlign)) {
    nextPatch.textAlign = prev.textAlign;
  }
  if ("logoPosition" in nextPatch && !VALID_LOGO_POSITIONS.has(nextPatch.logoPosition)) {
    nextPatch.logoPosition = prev.logoPosition;
  }
  if ("fontFamily" in nextPatch && !VALID_FONTS.has(nextPatch.fontFamily)) {
    nextPatch.fontFamily = prev.fontFamily;
  }

  for (const textKey of ["line1", "line2", "priceText", "priceAmount", "textColor", "bgColor", "logoUrl"]) {
    if (textKey in nextPatch && typeof nextPatch[textKey] !== "string") {
      nextPatch[textKey] = prev[textKey];
    }
  }

  for (const boolKey of ["showPerf", "useCustomDimensions", "multiPageEnabled", "autoFitText"]) {
    if (boolKey in nextPatch) {
      nextPatch[boolKey] = Boolean(nextPatch[boolKey]);
    }
  }

  if ("liteMotion" in nextPatch) {
    nextPatch.liteMotion =
      nextPatch.liteMotion === null ? null : Boolean(nextPatch.liteMotion);
  }

  const nextRows = nextPatch.rows ?? prev.rows;
  const nextCols = nextPatch.cols ?? prev.cols;
  const rawSkipRows = "skipRows" in nextPatch ? nextPatch.skipRows : prev.skipRows;
  if ("skipRows" in nextPatch || "rows" in nextPatch) {
    nextPatch.skipRows = Math.min(Math.max(0, nextRows - 1), Math.max(0, rawSkipRows));
  }
  const baseSelection = "selection" in nextPatch ? nextPatch.selection : prev.selection;

  if (baseSelection !== null && baseSelection !== undefined) {
    const validShape =
      typeof baseSelection === "object" &&
      Number.isInteger(baseSelection.r1) &&
      Number.isInteger(baseSelection.r2) &&
      Number.isInteger(baseSelection.c1) &&
      Number.isInteger(baseSelection.c2);

    if (!validShape || baseSelection.r1 < 0 || baseSelection.c1 < 0 || baseSelection.r1 >= nextRows || baseSelection.c1 >= nextCols) {
      nextPatch.selection = null;
    } else if (baseSelection.r2 >= nextRows || baseSelection.c2 >= nextCols) {
      nextPatch.selection = {
        ...baseSelection,
        r2: Math.min(baseSelection.r2, nextRows - 1),
        c2: Math.min(baseSelection.c2, nextCols - 1),
      };
    }
  }

  if ("pages" in nextPatch) {
    if (!Array.isArray(nextPatch.pages) || nextPatch.pages.length === 0) {
      nextPatch.pages = prev.pages;
    } else {
      nextPatch.pages = nextPatch.pages.map((p, idx) => ({
        id: p?.id ?? `page-${idx + 1}`,
        line1: typeof p?.line1 === "string" ? p.line1 : DEFAULT_STATE.line1,
        line2: typeof p?.line2 === "string" ? p.line2 : DEFAULT_STATE.line2,
        priceAmount: typeof p?.priceAmount === "string" ? p.priceAmount : DEFAULT_STATE.priceAmount,
      }));
    }
  }

  const pagesLen = (nextPatch.pages ?? prev.pages).length;
  if ("activePageIndex" in nextPatch || "pages" in nextPatch) {
    const idx = Number(nextPatch.activePageIndex ?? prev.activePageIndex);
    nextPatch.activePageIndex = Number.isFinite(idx)
      ? Math.min(pagesLen - 1, Math.max(0, Math.round(idx)))
      : 0;
  }

  return nextPatch;
}

function loadInitialState() {
  const saved = safeReadStorage(STATE_STORAGE_KEY);
  if (!saved || typeof saved !== "object") return DEFAULT_STATE;
  return { ...DEFAULT_STATE, ...sanitizePatch(DEFAULT_STATE, saved) };
}

function loadInitialPresets() {
  const saved = safeReadStorage(PRESETS_STORAGE_KEY);
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      item.config &&
      typeof item.config === "object",
  );
}

/**
 * Custom hook to manage the central state, auto-save, presets, and reset recovery.
 */
export function useStickerState() {
  const [state, setState] = useState(loadInitialState);
  const [savedPresets, setSavedPresets] = useState(loadInitialPresets);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [activeSection, setActiveSection] = useState("Label Data");
  const [calibrationTestMode, setCalibrationTestMode] = useState(false);

  const latestStateRef = useRef(state);
  latestStateRef.current = state;
  const isFirstRenderRef = useRef(true);
  const saveTimerRef = useRef(null);

  // Debounced auto-save to localStorage
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
      persistAppState(latestStateRef.current);
    }, AUTO_SAVE_DELAY_MS);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [state]);

  // Flush pending auto-save on tab hide/unload
  useEffect(() => {
    const flushPendingSave = () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
        persistAppState(latestStateRef.current);
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushPendingSave();
      }
    };

    window.addEventListener("pagehide", flushPendingSave);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("pagehide", flushPendingSave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Persist user presets safely
  useEffect(() => {
    safeWriteStorage(PRESETS_STORAGE_KEY, savedPresets);
  }, [savedPresets]);

  const update = useCallback((patch) => {
    setState((prev) => ({ ...prev, ...sanitizePatch(prev, patch) }));
  }, []);

  const handleLogoUpload = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file && file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (event) => update({ logoUrl: event.target.result });
        reader.readAsDataURL(file);
      }
      e.target.value = "";
    },
    [update],
  );

  const removeLogo = useCallback(() => {
    update({ logoUrl: "" });
  }, [update]);

  const addPage = useCallback(() => {
    setState((prev) => {
      const newPage = {
        id: createUniqueId(),
        line1: prev.line1,
        line2: prev.line2,
        priceAmount: prev.priceAmount,
      };
      return {
        ...prev,
        pages: [...prev.pages, newPage],
        activePageIndex: prev.pages.length,
      };
    });
  }, []);

  const removePage = useCallback((index) => {
    setState((prev) => {
      if (prev.pages.length <= 1) return prev;
      const newPages = prev.pages.filter((_, i) => i !== index);
      const newIndex = prev.activePageIndex >= newPages.length ? newPages.length - 1 : prev.activePageIndex;
      return { ...prev, pages: newPages, activePageIndex: newIndex };
    });
  }, []);

  const selectPage = useCallback((index) => {
    setState((prev) => ({ ...prev, activePageIndex: index }));
  }, []);

  const updatePageData = useCallback((index, field, value) => {
    setState((prev) => {
      const newPages = [...prev.pages];
      newPages[index] = { ...newPages[index], [field]: value };
      return { ...prev, pages: newPages };
    });
  }, []);

  const savePreset = useCallback((rawName) => {
    const trimmed = typeof rawName === "string" ? rawName.trim() : "";
    setSavedPresets((prev) => {
      const name = trimmed || `Custom Preset ${prev.length + 1}`;
      const newPreset = {
        id: `preset-${createUniqueId()}`,
        name,
        config: extractPresetConfig(latestStateRef.current),
      };
      return [newPreset, ...prev];
    });
  }, []);

  const applyPreset = useCallback(
    (preset) => {
      if (!preset?.config) return;
      update(preset.config);
    },
    [update],
  );

  const renamePreset = useCallback((id, nextName) => {
    const trimmed = typeof nextName === "string" ? nextName.trim() : "";
    if (!trimmed) return;
    setSavedPresets((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: trimmed } : p)),
    );
  }, []);

  const deletePreset = useCallback((id) => {
    setSavedPresets((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const resetToDefaults = useCallback(() => {
    setUndoSnapshot(latestStateRef.current);
    setState(DEFAULT_STATE);
  }, []);

  const undoReset = useCallback(() => {
    setUndoSnapshot((snap) => {
      if (snap) {
        setState(snap);
      }
      return null;
    });
  }, []);

  const dismissUndoReset = useCallback(() => {
    setUndoSnapshot(null);
  }, []);

  return {
    state,
    update,
    activeSection,
    setActiveSection,
    handleLogoUpload,
    removeLogo,
    addPage,
    removePage,
    selectPage,
    updatePageData,
    savedPresets,
    savePreset,
    applyPreset,
    renamePreset,
    deletePreset,
    resetToDefaults,
    canUndoReset: Boolean(undoSnapshot),
    undoReset,
    dismissUndoReset,
    calibrationTestMode,
    setCalibrationTestMode,
  };
}
