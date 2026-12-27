import React, { memo } from "react";

/**
 * Lightweight vector SVG overlay for plain-paper alignment calibration.
 * Uses viewBox in exact millimeters so screen preview and physical print match 1:1.
 */
function CalibrationOverlayComponent({
  mmWidth,
  mmHeight,
  rows,
  cols,
  offsetXMm,
  offsetYMm,
  skewDeg,
  topMarginMm,
  leftMarginMm,
}) {
  const xTicks = [];
  for (let x = 10; x < mmWidth; x += 10) {
    xTicks.push(x);
  }
  const yTicks = [];
  for (let y = 10; y < mmHeight; y += 10) {
    yTicks.push(y);
  }

  return (
    <div
      className="pointer-events-none absolute inset-0 z-20"
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${mmWidth} ${mmHeight}`}
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        {/* Outer printable page reference frame */}
        <rect
          x="0.3"
          y="0.3"
          width={mmWidth - 0.6}
          height={mmHeight - 0.6}
          fill="none"
          stroke="#6750A4"
          strokeWidth="0.35"
          strokeDasharray="2 1.5"
        />

        {/* Top ruler ticks every 10mm */}
        {xTicks.map((x) => (
          <g key={`xt-${x}`}>
            <line
              x1={x}
              y1="0"
              x2={x}
              y2={x % 50 === 0 ? 4.5 : 2.5}
              stroke="#1C1B1F"
              strokeWidth={x % 50 === 0 ? "0.3" : "0.18"}
            />
            {x % 50 === 0 && (
              <text
                x={x + 0.8}
                y="4.2"
                fontSize="2.4"
                fontFamily="monospace"
                fill="#1C1B1F"
              >
                {x}
              </text>
            )}
          </g>
        ))}

        {/* Left ruler ticks every 10mm */}
        {yTicks.map((y) => (
          <g key={`yt-${y}`}>
            <line
              x1="0"
              y1={y}
              x2={y % 50 === 0 ? 4.5 : 2.5}
              y2={y}
              stroke="#1C1B1F"
              strokeWidth={y % 50 === 0 ? "0.3" : "0.18"}
            />
            {y % 50 === 0 && (
              <text
                x="1"
                y={y - 0.8}
                fontSize="2.4"
                fontFamily="monospace"
                fill="#1C1B1F"
              >
                {y}
              </text>
            )}
          </g>
        ))}

        {/* Corner alignment crosshairs (10mm inset) */}
        {[
          [10, 10],
          [mmWidth - 10, 10],
          [10, mmHeight - 10],
          [mmWidth - 10, mmHeight - 10],
          [mmWidth / 2, mmHeight / 2],
        ].map(([cx, cy], idx) => (
          <g key={`ch-${idx}`}>
            <line
              x1={cx - 4}
              y1={cy}
              x2={cx + 4}
              y2={cy}
              stroke="#BA1A1A"
              strokeWidth="0.3"
            />
            <line
              x1={cx}
              y1={cy - 4}
              x2={cx}
              y2={cy + 4}
              stroke="#BA1A1A"
              strokeWidth="0.3"
            />
            <circle
              cx={cx}
              cy={cy}
              r="1.8"
              fill="none"
              stroke="#BA1A1A"
              strokeWidth="0.25"
            />
          </g>
        ))}

        {/* Calibration metadata banner */}
        <rect
          x="12"
          y={mmHeight - 11}
          width={mmWidth - 24}
          height="7.5"
          rx="1.5"
          fill="#FFFFFF"
          fillOpacity="0.92"
          stroke="#6750A4"
          strokeWidth="0.25"
        />
        <text
          x={mmWidth / 2}
          y={mmHeight - 6.3}
          textAnchor="middle"
          fontSize="2.7"
          fontWeight="bold"
          fontFamily="sans-serif"
          fill="#1C1B1F"
        >
          {`CALIBRATION TEST | ${mmWidth}x${mmHeight}mm | Grid ${rows}x${cols} | Top ${topMarginMm.toFixed(1)}mm Left ${leftMarginMm.toFixed(1)}mm | Offset X:${offsetXMm}mm Y:${offsetYMm}mm | Skew:${skewDeg}deg`}
        </text>
      </svg>
    </div>
  );
}

export const CalibrationOverlay = memo(CalibrationOverlayComponent);
