import React, { useMemo, useCallback, useDeferredValue, useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { RotateCcw, X } from "lucide-react";
import { Sidebar } from "./components/layout/Sidebar";
import { MainCanvas } from "./components/layout/MainCanvas";
import { useStickerState } from "./hooks/useStickerState";
import { usePWAInstall } from "./hooks/usePWAInstall";
import { PAPER_SIZES } from "./constants/paperSizes";
import { formatDisplayPrice } from "./utils/formatPrice";
import { getPerformanceHints } from "./utils/deviceHints";

const ALIGN_MAP = { left: "flex-start", center: "center", right: "flex-end" };
const LARGE_GRID_THRESHOLD = 100;

export default function App() {
  const {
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
    canUndoReset,
    undoReset,
    dismissUndoReset,
    calibrationTestMode,
    setCalibrationTestMode,
  } = useStickerState();

  const { isInstallable, handleInstallClick } = usePWAInstall();
  const { isLowSpec } = useMemo(() => getPerformanceHints(), []);
  const effectiveLiteMotion = state.liteMotion ?? isLowSpec;

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handlePrintCalibrationTest = useCallback(() => {
    const wasActive = calibrationTestMode;
    setCalibrationTestMode(true);
    const restore = () => {
      if (!wasActive) setCalibrationTestMode(false);
    };
    window.addEventListener("afterprint", restore, { once: true });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  }, [calibrationTestMode, setCalibrationTestMode]);

  useEffect(() => {
    if (!canUndoReset) return;
    const timer = setTimeout(dismissUndoReset, 6000);
    return () => clearTimeout(timer);
  }, [canUndoReset, dismissUndoReset]);

  const paperConfig = PAPER_SIZES[state.paperSize] || PAPER_SIZES["a4"];
  const scaleRatio = paperConfig.width / 595;
  const basePx = state.fontSize * 0.42 * scaleRatio;
  const pricePx = basePx * 1.05;
  const displayPrice = formatDisplayPrice(state.priceText, state.priceAmount);
  const hasCustomDims = Boolean(state.useCustomDimensions);

  const isLargeGrid = state.rows * state.cols > LARGE_GRID_THRESHOLD;
  const deferredLine1 = useDeferredValue(state.line1);
  const deferredLine2 = useDeferredValue(state.line2);
  const deferredDisplayPrice = useDeferredValue(displayPrice);

  // Compute Cells
  const cells = useMemo(() => {
    const arr = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const selected =
          r >= (state.skipRows || 0) &&
          (!state.selection ||
            (r >= state.selection.r1 &&
              r <= state.selection.r2 &&
              c >= state.selection.c1 &&
              c <= state.selection.c2));
        arr.push({ r, c, selected });
      }
    }
    return arr;
  }, [state.rows, state.cols, state.skipRows, state.selection]);

  const previewLine1 = isLargeGrid ? deferredLine1 : state.line1;
  const previewLine2 = isLargeGrid ? deferredLine2 : state.line2;
  const previewDisplayPrice = isLargeGrid ? deferredDisplayPrice : displayPrice;

  const pageData = useMemo(
    () => ({
      line1: previewLine1,
      line2: previewLine2,
      priceAmount: state.priceAmount,
      displayPrice: previewDisplayPrice,
    }),
    [previewLine1, previewLine2, state.priceAmount, previewDisplayPrice],
  );

  const isHorizontalLogo =
    state.logoUrl &&
    (state.logoPosition === "left" || state.logoPosition === "right");
  const cellFlexDirection = !state.logoUrl
    ? "column"
    : state.logoPosition === "left"
      ? "row"
      : state.logoPosition === "right"
        ? "row-reverse"
        : state.logoPosition === "bottom"
          ? "column-reverse"
          : "column";
  const cellAlignItems = isHorizontalLogo
    ? "center"
    : ALIGN_MAP[state.textAlign] || "center";
  const cellJustifyContent = isHorizontalLogo
    ? ALIGN_MAP[state.textAlign] || "center"
    : "center";

  const gridStyle = useMemo(
    () => ({
      display: "grid",
      gridTemplateRows: `repeat(${state.rows}, ${hasCustomDims ? "var(--sticker-height-px)" : "minmax(0, 1fr)"})`,
      gridTemplateColumns: `repeat(${state.cols}, ${hasCustomDims ? "var(--sticker-width-px)" : "minmax(0, 1fr)"})`,
      justifyContent: hasCustomDims ? "start" : "stretch",
      alignContent: hasCustomDims ? "start" : "stretch",
      padding: hasCustomDims ? undefined : `${state.margin}px`,
      gap: hasCustomDims ? undefined : `${state.gap}px`,
      fontFamily: `'${state.fontFamily}', "Noto Sans", system-ui, -apple-system, "Segoe UI", sans-serif`,
    }),
    [state.rows, state.cols, hasCustomDims, state.margin, state.gap, state.fontFamily],
  );

  return (
    <MotionConfig reducedMotion={effectiveLiteMotion ? "always" : "user"}>
      <div
        className={`flex flex-col lg:flex-row min-h-screen lg:h-screen w-full lg:overflow-hidden bg-[#FDFBFF] font-sans selection:bg-[#EADDFF] selection:text-[#21005D] print:h-auto print:min-h-0 print:w-full print:overflow-visible print:block ${
          effectiveLiteMotion ? "lite-motion" : ""
        }`}
      >
        <Sidebar
          state={state}
          update={update}
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          handleLogoUpload={handleLogoUpload}
          removeLogo={removeLogo}
          handlePrint={handlePrint}
          addPage={addPage}
          removePage={removePage}
          selectPage={selectPage}
          updatePageData={updatePageData}
          savedPresets={savedPresets}
          savePreset={savePreset}
          applyPreset={applyPreset}
          renamePreset={renamePreset}
          deletePreset={deletePreset}
          resetToDefaults={resetToDefaults}
          lowSpec={effectiveLiteMotion}
          calibrationTestMode={calibrationTestMode}
          setCalibrationTestMode={setCalibrationTestMode}
          onPrintCalibrationTest={handlePrintCalibrationTest}
        />

        <MainCanvas
          state={state}
          calibrationTestMode={calibrationTestMode}
          isInstallable={isInstallable}
          handleInstallClick={handleInstallClick}
          paperConfig={paperConfig}
          scaleRatio={scaleRatio}
          basePx={basePx}
          pricePx={pricePx}
          cellFlexDirection={cellFlexDirection}
          alignMap={ALIGN_MAP}
          cellAlignItems={cellAlignItems}
          cellJustifyContent={cellJustifyContent}
          hasCustomDims={hasCustomDims}
          gridStyle={gridStyle}
          cells={cells}
          pageData={pageData}
        />

        {canUndoReset && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 no-print print:hidden flex items-center gap-3 bg-[#1C1B1F] text-white px-4 py-3 rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.2)] text-xs font-semibold"
          >
            <span>Sheet reset to defaults.</span>
            <button
              type="button"
              onClick={undoReset}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#EADDFF] text-[#21005D] font-bold hover:bg-white transition-colors border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#EADDFF]"
            >
              <RotateCcw size={12} aria-hidden="true" />
              Undo
            </button>
            <button
              type="button"
              aria-label="Dismiss reset notification"
              onClick={dismissUndoReset}
              className="p-1 rounded-full text-white/70 hover:text-white bg-transparent border-none cursor-pointer"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
