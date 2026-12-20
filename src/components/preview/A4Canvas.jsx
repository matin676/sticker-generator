import React, { memo } from "react";
import { StickerCell } from "./StickerCell";

function A4CanvasComponent({
  line1,
  line2,
  displayPrice,
  cells,
  gridStyle,
  paperConfig,
  showPerf,
  bgColor,
  textColor,
  fontSize,
  fontWeight,
  logoUrl,
  logoSize,
  margin,
  gap,
  stickerWidthMm,
  stickerHeightMm,
  marginTopMm,
  marginLeftMm,
  gapXMm,
  gapYMm,
  scaleRatio,
  basePx,
  pricePx,
  cellFlexDirection,
  textAlign,
  cellAlignItems,
  cellJustifyContent,
  hasCustomDims,
}) {
  const pxPerMm = paperConfig.width / paperConfig.mmWidth;
  const mmPerPx = paperConfig.mmWidth / paperConfig.width;
  const safeWidthMm = Number(stickerWidthMm) > 0 ? Number(stickerWidthMm) : 38.1;
  const safeHeightMm = Number(stickerHeightMm) > 0 ? Number(stickerHeightMm) : 21.2;
  const safeMarginTopMm = Number.isFinite(Number(marginTopMm)) ? Number(marginTopMm) : 0;
  const safeMarginLeftMm = Number.isFinite(Number(marginLeftMm)) ? Number(marginLeftMm) : 0;
  const safeGapXMm = Number.isFinite(Number(gapXMm)) ? Number(gapXMm) : 0;
  const safeGapYMm = Number.isFinite(Number(gapYMm)) ? Number(gapYMm) : 0;
  const cellGapPx = fontSize * 0.4 * scaleRatio;
  const cellPadPx = hasCustomDims ? 4 : 2;
  const logoPx = logoSize * scaleRatio;

  return (
    <div
      className="a4-sheet bg-white mx-auto shadow-[0_20px_60px_rgba(0,0,0,0.08)] relative overflow-hidden transition-shadow duration-300 print:transition-none"
      style={{
        width: `${paperConfig.width}px`,
        height: `${paperConfig.height}px`,
        borderRadius: "16px",
        "--sticker-width-mm": `${safeWidthMm}mm`,
        "--sticker-height-mm": `${safeHeightMm}mm`,
        "--sticker-width-px": `${safeWidthMm * pxPerMm}px`,
        "--sticker-height-px": `${safeHeightMm * pxPerMm}px`,
        "--margin-top-mm": `${safeMarginTopMm}mm`,
        "--margin-left-mm": `${safeMarginLeftMm}mm`,
        "--gap-x-mm": `${safeGapXMm}mm`,
        "--gap-y-mm": `${safeGapYMm}mm`,
        "--margin-top-px": `${safeMarginTopMm * pxPerMm}px`,
        "--margin-left-px": `${safeMarginLeftMm * pxPerMm}px`,
        "--gap-x-px": `${safeGapXMm * pxPerMm}px`,
        "--gap-y-px": `${safeGapYMm * pxPerMm}px`,
        "--print-margin": `${margin * mmPerPx}mm`,
        "--print-gap": `${gap * mmPerPx}mm`,
        "--print-base-size": `${fontSize * 0.42 * (paperConfig.mmWidth / 595)}mm`,
        "--print-line2-size": `${fontSize * 0.42 * 0.8 * (paperConfig.mmWidth / 595)}mm`,
        "--print-price-size": `${fontSize * 0.42 * 1.05 * (paperConfig.mmWidth / 595)}mm`,
        "--print-logo-size": `${logoPx * mmPerPx}mm`,
        "--print-cell-gap": `${cellGapPx * mmPerPx}mm`,
        "--print-cell-padding": `${cellPadPx * mmPerPx}mm`,
        "--print-price-mt": `${4 * scaleRatio * mmPerPx}mm`,
      }}
    >
      <div
        className={`w-full h-full ${hasCustomDims ? "custom-layout-grid" : "standard-layout-grid"}`}
        style={gridStyle}
      >
        {cells.map((cell) => (
          <StickerCell
            key={`${cell.r}-${cell.c}`}
            selected={cell.selected}
            showPerf={showPerf}
            cellFlexDirection={cellFlexDirection}
            cellAlignItems={cellAlignItems}
            cellJustifyContent={cellJustifyContent}
            bgColor={bgColor}
            gap={`${cellGapPx}px`}
            hasCustomDims={hasCustomDims}
            padding={`${cellPadPx}px`}
            logoUrl={logoUrl}
            logoSize={logoPx}
            textAlign={textAlign}
            basePx={basePx}
            fontWeight={fontWeight}
            textColor={textColor}
            pricePx={pricePx}
            line1={line1}
            line2={line2}
            displayPrice={displayPrice}
          />
        ))}
      </div>
    </div>
  );
}

export const A4Canvas = memo(A4CanvasComponent);
