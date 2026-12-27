import React, { memo } from "react";
import { cn } from "../../utils/classNames";

function StickerCellComponent({
  selected,
  showPerf,
  isCalibrationTest = false,
  cellFlexDirection,
  cellAlignItems,
  cellJustifyContent,
  bgColor,
  gap,
  hasCustomDims,
  padding,
  logoUrl,
  logoSize,
  textAlign,
  basePx,
  fontWeight,
  textColor,
  pricePx,
  priceMarginTopPx,
  line1,
  line2,
  displayPrice,
}) {
  if (!selected) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "sticker-cell excluded",
          hasCustomDims && "custom-dim-cell",
          isCalibrationTest && "calibration-cell",
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "sticker-cell relative",
        (showPerf || isCalibrationTest) && "perf",
        isCalibrationTest && "calibration-cell",
        hasCustomDims && "custom-dim-cell",
      )}
      style={{
        flexDirection: cellFlexDirection,
        alignItems: cellAlignItems,
        justifyContent: cellJustifyContent,
        backgroundColor: isCalibrationTest ? "transparent" : bgColor,
        gap,
        padding,
      }}
    >
      {logoUrl && (
        <img
          src={logoUrl}
          alt=""
          className="print-logo shrink-0 object-contain"
          style={{ width: `${logoSize}px`, height: `${logoSize}px` }}
        />
      )}
      <div
        className="flex flex-col justify-center w-full min-w-0 min-h-0 max-h-full overflow-hidden flex-1"
        style={{ alignItems: textAlign }}
      >
        <span
          className="print-line1 leading-tight whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
          style={{ fontSize: `${basePx}px`, fontWeight, color: textColor }}
        >
          {line1}
        </span>
        <span
          className="print-line2 leading-tight whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
          style={{ fontSize: `${basePx * 0.8}px`, fontWeight, color: textColor }}
        >
          {line2}
        </span>
        {displayPrice && (
          <span
            className="print-price leading-tight whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
            style={{
              fontSize: `${pricePx}px`,
              fontWeight: 800,
              color: textColor,
              marginTop: `${priceMarginTopPx}px`,
            }}
          >
            {displayPrice}
          </span>
        )}
      </div>
    </div>
  );
}

// React.memo prevents re-rendering all stickers when unnecessary layout states change.
export const StickerCell = memo(StickerCellComponent);
