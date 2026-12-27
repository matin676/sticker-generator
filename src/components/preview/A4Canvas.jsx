import React, { memo } from "react";
import { StickerCell } from "./StickerCell";
import { CalibrationOverlay } from "./CalibrationOverlay";

function A4CanvasComponent({
  line1,
  line2,
  displayPrice,
  cells,
  rows,
  cols,
  gridStyle,
  paperConfig,
  showPerf,
  bgColor,
  textColor,
  fontSize,
  fontWeight,
  logoUrl,
  logoSize,
  logoPosition,
  margin,
  gap,
  stickerWidthMm,
  stickerHeightMm,
  marginTopMm,
  marginLeftMm,
  gapXMm,
  gapYMm,
  autoFitText,
  calibrationTestMode,
  printOffsetXMm,
  printOffsetYMm,
  printSkewDeg,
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
  const safeOffsetXMm = Number.isFinite(Number(printOffsetXMm)) ? Number(printOffsetXMm) : 0;
  const safeOffsetYMm = Number.isFinite(Number(printOffsetYMm)) ? Number(printOffsetYMm) : 0;
  const safeSkewDeg = Number.isFinite(Number(printSkewDeg)) ? Number(printSkewDeg) : 0;

  const cellPadPx = hasCustomDims ? 3 : 2;
  const rawCellGapPx = fontSize * 0.35 * scaleRatio;
  const rawLogoPx = logoSize * scaleRatio;
  const rawPriceMtPx = 3 * scaleRatio;

  // Compute auto-fit scale so multi-line text + optional logo stay strictly inside physical cell height
  let fitScale = 1;
  if (autoFitText) {
    const cellHeightMm = hasCustomDims
      ? safeHeightMm
      : Math.max(
          8,
          (paperConfig.mmHeight -
            2 * margin * mmPerPx -
            Math.max(0, rows - 1) * gap * mmPerPx) /
            Math.max(1, rows),
        );
    const reservedVerticalMm = 2 * cellPadPx * mmPerPx + 0.6;
    const innerHeightMm = Math.max(4, cellHeightMm - reservedVerticalMm);

    const line1Mm = fontSize * 0.42 * (paperConfig.mmWidth / 595);
    const line2Mm = line1Mm * 0.8;
    const priceMm = displayPrice ? line1Mm * 1.05 : 0;
    const priceMtMm = displayPrice ? rawPriceMtPx * mmPerPx : 0;
    const textBlockMm =
      (line1 ? line1Mm * 1.2 : 0) +
      (line2 ? line2Mm * 1.2 : 0) +
      (displayPrice ? priceMm * 1.2 + priceMtMm : 0);

    const logoMm = logoUrl ? rawLogoPx * mmPerPx : 0;
    const gapMm = logoUrl ? rawCellGapPx * mmPerPx : 0;
    const isHorizontalLogo =
      logoUrl && (logoPosition === "left" || logoPosition === "right");
    const requiredHeightMm = !logoUrl
      ? textBlockMm
      : isHorizontalLogo
        ? Math.max(textBlockMm, logoMm)
        : textBlockMm + logoMm + gapMm;

    if (requiredHeightMm > innerHeightMm && requiredHeightMm > 0) {
      fitScale = Math.max(0.45, innerHeightMm / requiredHeightMm);
    }
  }

  const effectiveBasePx = basePx * fitScale;
  const effectivePricePx = pricePx * fitScale;
  const effectiveLogoPx = rawLogoPx * fitScale;
  const effectiveCellGapPx = rawCellGapPx * fitScale;
  const effectivePriceMtPx = rawPriceMtPx * fitScale;

  const activeTopMarginMm = hasCustomDims ? safeMarginTopMm : margin * mmPerPx;
  const activeLeftMarginMm = hasCustomDims ? safeMarginLeftMm : margin * mmPerPx;

  return (
    <div
      className="a4-sheet bg-white mx-auto shadow-[0_20px_60px_rgba(0,0,0,0.08)] relative overflow-hidden transition-shadow duration-300 print:transition-none"
      style={{
        width: `${paperConfig.width}px`,
        height: `${paperConfig.height}px`,
        borderRadius: "16px",
        "--grid-rows": rows,
        "--grid-cols": cols,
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
        "--cal-x-mm": `${safeOffsetXMm}mm`,
        "--cal-y-mm": `${safeOffsetYMm}mm`,
        "--cal-x-px": `${safeOffsetXMm * pxPerMm}px`,
        "--cal-y-px": `${safeOffsetYMm * pxPerMm}px`,
        "--cal-skew-deg": `${safeSkewDeg}deg`,
        "--print-margin": `${margin * mmPerPx}mm`,
        "--print-gap": `${gap * mmPerPx}mm`,
        "--print-base-size": `${effectiveBasePx * mmPerPx}mm`,
        "--print-line2-size": `${effectiveBasePx * 0.8 * mmPerPx}mm`,
        "--print-price-size": `${effectivePricePx * mmPerPx}mm`,
        "--print-logo-size": `${effectiveLogoPx * mmPerPx}mm`,
        "--print-cell-gap": `${effectiveCellGapPx * mmPerPx}mm`,
        "--print-cell-padding": `${cellPadPx * mmPerPx}mm`,
        "--print-price-mt": `${effectivePriceMtPx * mmPerPx}mm`,
      }}
    >
      <div className="print-calibration-stage relative w-full h-full">
        <div
          className={`w-full h-full ${hasCustomDims ? "custom-layout-grid" : "standard-layout-grid"}`}
          style={gridStyle}
        >
          {cells.map((cell) => (
            <StickerCell
              key={`${cell.r}-${cell.c}`}
              selected={cell.selected}
              showPerf={showPerf}
              isCalibrationTest={calibrationTestMode}
              cellFlexDirection={cellFlexDirection}
              cellAlignItems={cellAlignItems}
              cellJustifyContent={cellJustifyContent}
              bgColor={bgColor}
              gap={`${effectiveCellGapPx}px`}
              hasCustomDims={hasCustomDims}
              padding={`${cellPadPx}px`}
              logoUrl={logoUrl}
              logoSize={effectiveLogoPx}
              textAlign={textAlign}
              basePx={effectiveBasePx}
              fontWeight={fontWeight}
              textColor={textColor}
              pricePx={effectivePricePx}
              priceMarginTopPx={effectivePriceMtPx}
              line1={line1}
              line2={line2}
              displayPrice={displayPrice}
            />
          ))}
        </div>
        {calibrationTestMode && (
          <CalibrationOverlay
            mmWidth={paperConfig.mmWidth}
            mmHeight={paperConfig.mmHeight}
            rows={rows}
            cols={cols}
            offsetXMm={safeOffsetXMm}
            offsetYMm={safeOffsetYMm}
            skewDeg={safeSkewDeg}
            topMarginMm={activeTopMarginMm}
            leftMarginMm={activeLeftMarginMm}
          />
        )}
      </div>
    </div>
  );
}

export const A4Canvas = memo(A4CanvasComponent);
