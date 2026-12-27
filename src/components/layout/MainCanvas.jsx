import React, { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { A4Canvas } from "../preview/A4Canvas";
import { formatDisplayPrice } from "../../utils/formatPrice";

export function MainCanvas({
  state,
  calibrationTestMode,
  isInstallable,
  handleInstallClick,
  paperConfig,
  scaleRatio,
  basePx,
  pricePx,
  cellFlexDirection,
  alignMap,
  cellAlignItems,
  cellJustifyContent,
  hasCustomDims,
  gridStyle,
  cells,
  pageData,
}) {
  const viewportRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const updateWidth = () => {
      const style = window.getComputedStyle(el);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      setContainerWidth(Math.max(0, el.clientWidth - padX));
    };

    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const previewScale =
    containerWidth > 0 && containerWidth < paperConfig.width
      ? containerWidth / paperConfig.width
      : 1;

  const textAlign = alignMap[state.textAlign] || "center";

  const renderScaledSheet = (key, line1, line2, displayPrice) => (
    <div
      key={key}
      className="sheet-scaler"
      style={{
        width: `${paperConfig.width * previewScale}px`,
        height: `${paperConfig.height * previewScale}px`,
      }}
    >
      <div
        className="sheet-scaler-inner"
        style={{
          width: `${paperConfig.width}px`,
          height: `${paperConfig.height}px`,
          transform: previewScale < 1 ? `scale(${previewScale})` : undefined,
          transformOrigin: "top left",
        }}
      >
        <A4Canvas
          line1={line1}
          line2={line2}
          displayPrice={displayPrice}
          cells={cells}
          rows={state.rows}
          cols={state.cols}
          gridStyle={gridStyle}
          paperConfig={paperConfig}
          showPerf={state.showPerf}
          bgColor={state.bgColor}
          textColor={state.textColor}
          fontSize={state.fontSize}
          fontWeight={state.fontWeight}
          logoUrl={state.logoUrl}
          logoSize={state.logoSize}
          logoPosition={state.logoPosition}
          margin={state.margin}
          gap={state.gap}
          stickerWidthMm={state.stickerWidthMm}
          stickerHeightMm={state.stickerHeightMm}
          marginTopMm={state.marginTopMm}
          marginLeftMm={state.marginLeftMm}
          gapXMm={state.gapXMm}
          gapYMm={state.gapYMm}
          autoFitText={state.autoFitText}
          calibrationTestMode={calibrationTestMode}
          printOffsetXMm={state.printOffsetXMm}
          printOffsetYMm={state.printOffsetYMm}
          printSkewDeg={state.printSkewDeg}
          scaleRatio={scaleRatio}
          basePx={basePx}
          pricePx={pricePx}
          cellFlexDirection={cellFlexDirection}
          textAlign={textAlign}
          cellAlignItems={cellAlignItems}
          cellJustifyContent={cellJustifyContent}
          hasCustomDims={hasCustomDims}
        />
      </div>
    </div>
  );

  return (
    <main className="scroll-pane flex-1 lg:overflow-auto bg-[#F4F2F6] lg:rounded-l-[40px] m-0 lg:m-6 lg:ml-0 shadow-inner relative print:m-0 print:rounded-none print:bg-transparent">
      <AnimatePresence>
        {isInstallable && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed lg:absolute top-4 right-4 sm:top-6 sm:right-8 z-50 no-print print:hidden"
          >
            <button
              type="button"
              onClick={handleInstallClick}
              className="tap-btn flex items-center gap-2 px-5 py-2.5 bg-[#6750A4] text-white rounded-full font-bold text-[13px] tracking-wide shadow-[0_4px_12px_rgba(103,80,164,0.3)] hover:bg-[#5a468f] cursor-pointer border-none outline-none focus-visible:ring-2 focus-visible:ring-[#21005D] focus-visible:ring-offset-2"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Install App
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        ref={viewportRef}
        className="min-h-full flex flex-col items-center justify-start p-4 sm:p-8 lg:p-12 print:p-0 print:block print:min-h-0 print:h-auto"
      >
        <style>{`
          @page { size: ${paperConfig.pageSize}; margin: 0mm; }
          @media print {
            .a4-sheet {
              width: ${paperConfig.mmWidth}mm !important;
              height: calc(${paperConfig.mmHeight}mm - 0.4mm) !important;
              max-width: ${paperConfig.mmWidth}mm !important;
              max-height: calc(${paperConfig.mmHeight}mm - 0.4mm) !important;
            }
          }
        `}</style>

        <div className="relative flex flex-col gap-8 lg:gap-12 w-full items-center print:gap-0 print:block">
          {state.multiPageEnabled
            ? state.pages.map((p) =>
                renderScaledSheet(
                  p.id,
                  p.line1,
                  p.line2,
                  formatDisplayPrice(state.priceText, p.priceAmount),
                ),
              )
            : renderScaledSheet(
                "single-page",
                pageData.line1,
                pageData.line2,
                pageData.displayPrice,
              )}
        </div>
      </div>
    </main>
  );
}
