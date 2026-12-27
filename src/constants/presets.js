export const BUILTIN_PRESETS = [
  {
    id: "builtin-avery-65",
    name: "A4 Avery 65-up (13×5)",
    builtIn: true,
    config: {
      paperSize: "a4-avery10",
      rows: 13,
      cols: 5,
      useCustomDimensions: true,
      stickerWidthMm: 38.1,
      stickerHeightMm: 21.2,
      marginTopMm: 10.7,
      marginLeftMm: 7.2,
      gapXMm: 2.5,
      gapYMm: 0,
      showPerf: true,
      fontSize: 17,
      fontFamily: "Inter",
      fontWeight: 500,
    },
  },
  {
    id: "builtin-a4-24up",
    name: "A4 Address 24-up (8×3)",
    builtIn: true,
    config: {
      paperSize: "a4",
      rows: 8,
      cols: 3,
      useCustomDimensions: true,
      stickerWidthMm: 63.5,
      stickerHeightMm: 33.9,
      marginTopMm: 13,
      marginLeftMm: 7.2,
      gapXMm: 2.5,
      gapYMm: 0,
      showPerf: true,
      fontSize: 20,
      fontFamily: "Inter",
      fontWeight: 600,
    },
  },
  {
    id: "builtin-price-40up",
    name: "Price Tags A4 (10×4)",
    builtIn: true,
    config: {
      paperSize: "a4",
      rows: 10,
      cols: 4,
      useCustomDimensions: false,
      margin: 10,
      gap: 4,
      showPerf: true,
      fontSize: 16,
      fontFamily: "Inter",
      fontWeight: 600,
      priceText: "Rs.",
    },
  },
];

const PRESET_KEYS = [
  "line1",
  "line2",
  "priceText",
  "priceAmount",
  "paperSize",
  "rows",
  "cols",
  "margin",
  "gap",
  "marginTopMm",
  "marginLeftMm",
  "gapXMm",
  "gapYMm",
  "showPerf",
  "fontSize",
  "fontFamily",
  "fontWeight",
  "textAlign",
  "textColor",
  "bgColor",
  "stickerWidthMm",
  "stickerHeightMm",
  "useCustomDimensions",
  "autoFitText",
];

/**
 * Extracts only lightweight layout, typography, and rate fields for a saved preset.
 */
export function extractPresetConfig(state) {
  const config = {};
  for (const key of PRESET_KEYS) {
    if (key in state) {
      config[key] = state[key];
    }
  }
  return config;
}
