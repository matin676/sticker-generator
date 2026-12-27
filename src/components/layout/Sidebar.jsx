import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Grid3X3,
  Palette,
  LayoutTemplate,
  Image as ImageIcon,
  Trash2,
  Printer,
  AlignLeft,
  AlignCenter,
  AlignRight,
  FileImage,
  Type as TypeIcon,
  Layers,
  Info,
  X,
  Crosshair,
  RotateCcw,
} from "lucide-react";
import {
  FloatingInput,
  ExpressiveStepper,
  ExpressiveToggle,
  ExpressiveSelect,
  SegmentedControl,
} from "../controls/FormControls";
import { SurfaceCard } from "../controls/SurfaceCard";
import { GridSelection } from "../controls/GridSelection";
import { PresetManager } from "../controls/PresetManager";
import { MOTION_TRANSITIONS } from "../../constants/motion";
import {
  CALIBRATION_DISMISSED_KEY,
  safeReadStorage,
  safeWriteStorage,
} from "../../utils/storage";

export function Sidebar({
  state,
  update,
  activeSection,
  setActiveSection,
  handleLogoUpload,
  removeLogo,
  handlePrint,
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
  lowSpec = false,
  calibrationTestMode = false,
  setCalibrationTestMode,
  onPrintCalibrationTest,
}) {
  const [showCalibrationGuide, setShowCalibrationGuide] = useState(() => {
    const dismissed = safeReadStorage(CALIBRATION_DISMISSED_KEY);
    return dismissed !== true;
  });
  const [printStatus, setPrintStatus] = useState("");
  const printStatusTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (printStatusTimerRef.current) clearTimeout(printStatusTimerRef.current);
    };
  }, []);

  const triggerPrint = () => {
    setPrintStatus("Opening print dialog…");
    if (printStatusTimerRef.current) clearTimeout(printStatusTimerRef.current);
    printStatusTimerRef.current = setTimeout(() => setPrintStatus(""), 2500);
    handlePrint();
  };

  const dismissCalibrationGuide = () => {
    setShowCalibrationGuide(false);
    safeWriteStorage(CALIBRATION_DISMISSED_KEY, true);
  };

  const toggleCalibrationGuide = () => {
    setShowCalibrationGuide((prev) => {
      const next = !prev;
      safeWriteStorage(CALIBRATION_DISMISSED_KEY, !next);
      return next;
    });
  };
  return (
    <aside className="w-full lg:w-100 xl:w-105 lg:h-full bg-[#FDFBFF] flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 shrink-0 relative print:hidden">
      <div className="p-6 sm:p-8 pb-4 shrink-0">
        <div className="flex items-center gap-4 mb-2">
          <div
            className="w-12 h-12 rounded-2xl bg-[#6750A4] text-white flex items-center justify-center shadow-[0_8px_16px_rgba(103,80,164,0.3)] transform -rotate-6 transition-transform hover:rotate-0 cursor-pointer"
            aria-hidden="true"
          >
            <LayoutTemplate size={24} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#1C1B1F] tracking-tight">
              Sticker<span className="text-[#6750A4]">Pro</span>
            </h1>
            <p className="text-[11px] font-bold tracking-widest text-[#6750A4] uppercase mt-1">
              Material Expressive
            </p>
          </div>
        </div>
      </div>

      <div className="scroll-pane flex-1 min-h-0 lg:overflow-y-auto px-4 sm:px-6 pb-6 hidden-scrollbar space-y-6 scroll-smooth">
        {/* Label Data Section */}
        {!state.multiPageEnabled && (
          <SurfaceCard
            icon={TypeIcon}
            title="Label Data"
            lowSpec={lowSpec}
            isOpen={activeSection === "Label Data"}
            onToggle={() =>
              setActiveSection(
                activeSection === "Label Data" ? "" : "Label Data",
              )
            }
          >
            <div className="space-y-4">
              <FloatingInput
                label="Line 1 (Item Name)"
                id="line1"
                value={state.line1}
                onChange={(val) => update({ line1: val })}
                placeholder="e.g. ITEM NAME:"
              />
              <FloatingInput
                label="Line 2 (Code/Details)"
                id="line2"
                value={state.line2}
                onChange={(val) => update({ line2: val })}
                placeholder="e.g. STK-9100"
              />
              <div className="flex gap-4">
                <div className="w-1/3">
                  <FloatingInput
                    label="Currency"
                    id="priceText"
                    value={state.priceText}
                    onChange={(val) => update({ priceText: val })}
                    placeholder="Rs."
                  />
                </div>
                <FloatingInput
                  label="Price Amount"
                  id="priceAmount"
                  value={state.priceAmount}
                  onChange={(val) => update({ priceAmount: val })}
                  placeholder="1450/-"
                />
              </div>
            </div>
          </SurfaceCard>
        )}

        {/* Paper & Layout Section */}
        <SurfaceCard
          icon={Grid3X3}
          title="Paper & Layout"
          lowSpec={lowSpec}
          isOpen={activeSection === "Paper & Layout"}
          onToggle={() =>
            setActiveSection(
              activeSection === "Paper & Layout" ? "" : "Paper & Layout",
            )
          }
        >
          <div className="space-y-4">
            <PresetManager
              savedPresets={savedPresets}
              onApplyPreset={applyPreset}
              onSavePreset={savePreset}
              onRenamePreset={renamePreset}
              onDeletePreset={deletePreset}
              onResetDefaults={resetToDefaults}
              lowSpec={lowSpec}
            />

            <div className="border-t border-[#EADDFF]/60 pt-4 space-y-4">
            <ExpressiveSelect
              label="Paper Template"
              id="paperSize"
              value={state.paperSize}
              onChange={(val) => update({ paperSize: val })}
              options={[
                { value: "a4", label: "A4 Standard" },
                { value: "a4-avery10", label: "A4 Avery (10x5)" },
                { value: "a3", label: "A3 Standard" },
                { value: "letter", label: "US Letter" },
                { value: "legal", label: "US Legal" },
              ]}
            />

            <div className="p-4 bg-[#F4EFF4] rounded-2xl mb-4">
              <ExpressiveToggle
                label="Use Custom Sticker Dimensions"
                checked={state.useCustomDimensions}
                lowSpec={lowSpec}
                onChange={() =>
                  update({ useCustomDimensions: !state.useCustomDimensions })
                }
              />
            </div>
            {state.useCustomDimensions && (
              <motion.div
                initial={lowSpec ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={lowSpec ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.reveal}
                className="space-y-4"
              >
                  <div className="flex gap-4">
                    <FloatingInput
                      label="Width (mm)"
                      id="stickerWidthMm"
                      type="number"
                      min={5}
                      max={300}
                      value={state.stickerWidthMm}
                      onChange={(val) => update({ stickerWidthMm: val })}
                      placeholder="e.g. 38.1"
                    />
                    <FloatingInput
                      label="Height (mm)"
                      id="stickerHeightMm"
                      type="number"
                      min={5}
                      max={300}
                      value={state.stickerHeightMm}
                      onChange={(val) => update({ stickerHeightMm: val })}
                      placeholder="e.g. 21.2"
                    />
                  </div>
                  <div className="flex gap-4">
                    <FloatingInput
                      label="Top Margin (mm)"
                      id="marginTopMm"
                      type="number"
                      min={0}
                      max={200}
                      value={state.marginTopMm}
                      onChange={(val) => update({ marginTopMm: val })}
                      placeholder="e.g. 10.7"
                    />
                    <FloatingInput
                      label="Left Margin (mm)"
                      id="marginLeftMm"
                      type="number"
                      min={0}
                      max={200}
                      value={state.marginLeftMm}
                      onChange={(val) => update({ marginLeftMm: val })}
                      placeholder="e.g. 7.2"
                    />
                  </div>
                  <div className="flex gap-4">
                    <FloatingInput
                      label="Horiz. Gap (mm)"
                      id="gapXMm"
                      type="number"
                      min={0}
                      max={100}
                      value={state.gapXMm}
                      onChange={(val) => update({ gapXMm: val })}
                      placeholder="e.g. 2.5"
                    />
                    <FloatingInput
                      label="Vert. Gap (mm)"
                      id="gapYMm"
                      type="number"
                      min={0}
                      max={100}
                      value={state.gapYMm}
                      onChange={(val) => update({ gapYMm: val })}
                      placeholder="e.g. 0"
                    />
                  </div>
                </motion.div>
              )}

            <div className="flex gap-4">
              <ExpressiveStepper
                label="Rows"
                id="rows"
                value={state.rows}
                min={1}
                max={50}
                onChange={(val) => update({ rows: val })}
              />
              <ExpressiveStepper
                label="Cols"
                id="cols"
                value={state.cols}
                min={1}
                max={50}
                onChange={(val) => update({ cols: val })}
              />
            </div>
            {!state.useCustomDimensions && (
              <div className="flex gap-4">
                <ExpressiveStepper
                  label="Margin"
                  id="margin"
                  value={state.margin}
                  min={0}
                  max={100}
                  onChange={(val) => update({ margin: val })}
                />
                <ExpressiveStepper
                  label="Gap"
                  id="gap"
                  value={state.gap}
                  min={0}
                  max={50}
                  onChange={(val) => update({ gap: val })}
                />
              </div>
            )}
            <div className="pt-2 space-y-3">
              <ExpressiveToggle
                label="Show Die-cut Borders"
                checked={state.showPerf}
                lowSpec={lowSpec}
                onChange={() => update({ showPerf: !state.showPerf })}
              />
              <ExpressiveToggle
                label="Auto-Fit Text Inside Cells"
                checked={state.autoFitText}
                lowSpec={lowSpec}
                onChange={() => update({ autoFitText: !state.autoFitText })}
              />
              <ExpressiveToggle
                label="Lite Motion (Low-Spec / 4GB RAM)"
                checked={lowSpec}
                lowSpec={lowSpec}
                onChange={() => update({ liteMotion: !lowSpec })}
              />
            </div>

            <ExpressiveStepper
              label="Skip Top Rows (Reuse Partial Sheet)"
              id="skipRows"
              value={state.skipRows || 0}
              min={0}
              max={Math.max(0, state.rows - 1)}
              onChange={(val) => update({ skipRows: val })}
            />

            <GridSelection
              rows={state.rows}
              cols={state.cols}
              selection={state.selection}
              onChange={(sel) => update({ selection: sel })}
            />

            <div className="border-t border-[#EADDFF]/60 pt-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold tracking-widest text-[#6750A4] uppercase pl-1 flex items-center gap-1.5">
                  <Crosshair size={12} aria-hidden="true" />
                  Printer Calibration
                </span>
                {(state.printOffsetXMm !== 0 ||
                  state.printOffsetYMm !== 0 ||
                  state.printSkewDeg !== 0) && (
                  <button
                    type="button"
                    onClick={() =>
                      update({
                        printOffsetXMm: 0,
                        printOffsetYMm: 0,
                        printSkewDeg: 0,
                      })
                    }
                    className="tap-chip flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F4EFF4] text-[#49454F] text-[10px] font-bold hover:bg-[#EADDFF] hover:text-[#21005D] border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4]"
                  >
                    <RotateCcw size={10} aria-hidden="true" />
                    Zero Offsets
                  </button>
                )}
              </div>

              <div className="flex gap-3">
                <ExpressiveStepper
                  label="X Offset (mm)"
                  id="printOffsetXMm"
                  value={state.printOffsetXMm || 0}
                  min={-5}
                  max={5}
                  step={0.25}
                  onChange={(val) => update({ printOffsetXMm: val })}
                />
                <ExpressiveStepper
                  label="Y Offset (mm)"
                  id="printOffsetYMm"
                  value={state.printOffsetYMm || 0}
                  min={-5}
                  max={5}
                  step={0.25}
                  onChange={(val) => update({ printOffsetYMm: val })}
                />
              </div>

              <div className="space-y-1.5">
                <ExpressiveStepper
                  label="Skew Nudge (°)"
                  id="printSkewDeg"
                  value={state.printSkewDeg || 0}
                  min={-1.5}
                  max={1.5}
                  step={0.1}
                  onChange={(val) => update({ printSkewDeg: val })}
                />
                <p className="text-[10px] text-[#49454F] leading-snug px-1">
                  Skew angle is a software workaround for roller drift—tighten paper-tray guides first.
                </p>
              </div>

              <div className="p-3 bg-[#F4EFF4] rounded-2xl space-y-2.5">
                <ExpressiveToggle
                  label="Alignment Crosshair Overlay"
                  checked={calibrationTestMode}
                  lowSpec={lowSpec}
                  onChange={() => setCalibrationTestMode?.(!calibrationTestMode)}
                />
                <button
                  type="button"
                  onClick={onPrintCalibrationTest}
                  className="tap-chip w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-white text-[#6750A4] rounded-xl text-xs font-bold border border-[#EADDFF] hover:bg-[#EADDFF]/60 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4]"
                >
                  <Crosshair size={14} aria-hidden="true" />
                  Print Alignment Test (Plain Paper)
                </button>
              </div>
            </div>
            </div>
          </div>
        </SurfaceCard>

        {/* Typography & Style Section */}
        <SurfaceCard
          icon={Palette}
          title="Typography & Style"
          lowSpec={lowSpec}
          isOpen={activeSection === "Typography & Style"}
          onToggle={() =>
            setActiveSection(
              activeSection === "Typography & Style"
                ? ""
                : "Typography & Style",
            )
          }
        >
          <div className="space-y-6">
            <div className="flex gap-4">
              <ExpressiveStepper
                label="Font Size"
                id="fontSize"
                value={state.fontSize}
                min={8}
                max={72}
                onChange={(val) => update({ fontSize: val })}
              />
              <ExpressiveSelect
                label="Weight"
                id="fontWeight"
                value={state.fontWeight}
                onChange={(val) => update({ fontWeight: parseInt(val, 10) })}
                options={[
                  { value: 400, label: "Regular" },
                  { value: 500, label: "Medium" },
                  { value: 600, label: "SemiBold" },
                  { value: 700, label: "Bold" },
                  { value: 800, label: "Black" },
                ]}
              />
            </div>

            <ExpressiveSelect
              label="Font Family"
              id="fontFamily"
              value={state.fontFamily}
              onChange={(val) => update({ fontFamily: val })}
              options={[
                { value: "Inter", label: "Inter" },
                { value: "Roboto", label: "Roboto" },
                { value: "Outfit", label: "Outfit" },
                { value: "Montserrat", label: "Montserrat" },
                { value: "Courier New", label: "Monospace" },
                { value: "Georgia", label: "Serif" },
              ]}
            />

            <div>
              <span
                id="text-align-label"
                className="text-[10px] font-bold tracking-widest text-[#6750A4] uppercase block mb-3 pl-2"
              >
                Text Alignment
              </span>
              <SegmentedControl
                labelId="text-align-label"
                value={state.textAlign}
                onChange={(align) => update({ textAlign: align })}
                items={[
                  {
                    value: "left",
                    ariaLabel: "Align text left",
                    content: <AlignLeft size={18} aria-hidden="true" />,
                  },
                  {
                    value: "center",
                    ariaLabel: "Align text center",
                    content: <AlignCenter size={18} aria-hidden="true" />,
                  },
                  {
                    value: "right",
                    ariaLabel: "Align text right",
                    content: <AlignRight size={18} aria-hidden="true" />,
                  },
                ]}
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1 bg-[#F4EFF4] p-3 rounded-2xl">
                <label
                  htmlFor="textColorPicker"
                  className="text-[10px] font-bold tracking-widest text-[#6750A4] uppercase block mb-2"
                >
                  Text Color
                </label>
                <div className="bg-white rounded-xl p-2 flex items-center gap-3">
                  <div
                    className="relative w-8 h-8 rounded-full shrink-0 border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.12)] focus-within:ring-2 focus-within:ring-[#6750A4] focus-within:ring-offset-1 transition-shadow"
                    style={{ backgroundColor: state.textColor }}
                  >
                    <input
                      id="textColorPicker"
                      type="color"
                      aria-label="Text Color"
                      value={state.textColor}
                      onChange={(e) => update({ textColor: e.target.value })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                  <span className="text-xs font-bold text-[#1C1B1F] uppercase tracking-wider">
                    {state.textColor}
                  </span>
                </div>
              </div>

              <div className="flex-1 bg-[#F4EFF4] p-3 rounded-2xl">
                <label
                  htmlFor="bgColorPicker"
                  className="text-[10px] font-bold tracking-widest text-[#6750A4] uppercase block mb-2"
                >
                  Background
                </label>
                <div className="bg-white rounded-xl p-2 flex items-center gap-3">
                  <div
                    className="relative w-8 h-8 rounded-full shrink-0 border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.12)] focus-within:ring-2 focus-within:ring-[#6750A4] focus-within:ring-offset-1 transition-shadow"
                    style={{ backgroundColor: state.bgColor }}
                  >
                    <input
                      id="bgColorPicker"
                      type="color"
                      aria-label="Background Color"
                      value={state.bgColor}
                      onChange={(e) => update({ bgColor: e.target.value })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                  <span className="text-xs font-bold text-[#1C1B1F] uppercase tracking-wider">
                    {state.bgColor}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <span
                id="color-presets-label"
                className="text-[10px] font-bold tracking-widest text-[#6750A4] uppercase block mb-3 pl-2"
              >
                Color Presets
              </span>
              <div
                role="group"
                aria-labelledby="color-presets-label"
                className="bg-[#F4EFF4] p-2.5 rounded-full flex justify-between items-center"
              >
                {[
                  { text: "#1a1d23", bg: "#ffffff", name: "Default" },
                  { text: "#1e3a5f", bg: "#e8f4fd", name: "Blue" },
                  { text: "#5c2d00", bg: "#fff7ed", name: "Warm" },
                  { text: "#14532d", bg: "#f0fdf4", name: "Green" },
                  { text: "#4c1d95", bg: "#f5f3ff", name: "Purple" },
                  { text: "#ffffff", bg: "#1a1d23", name: "Dark" },
                  { text: "#dc2626", bg: "#fef2f2", name: "Red" },
                  { text: "#92400e", bg: "#fffbeb", name: "Gold" },
                ].map((preset) => {
                  const isActive =
                    state.textColor.toLowerCase() ===
                      preset.text.toLowerCase() &&
                    state.bgColor.toLowerCase() === preset.bg.toLowerCase();
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      title={preset.name}
                      aria-label={`Color preset: ${preset.name}`}
                      aria-pressed={isActive}
                      onClick={() =>
                        update({ textColor: preset.text, bgColor: preset.bg })
                      }
                      className={`tap-swatch w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border border-black/5 cursor-pointer hover:scale-105 outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4] ${isActive ? "scale-105 ring-2 ring-[#6750A4] ring-offset-2 ring-offset-[#F4EFF4]" : ""}`}
                      style={{ backgroundColor: preset.bg, color: preset.text }}
                    >
                      A
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </SurfaceCard>

        {/* Branding Section */}
        <SurfaceCard
          icon={ImageIcon}
          title="Logo / Icon"
          lowSpec={lowSpec}
          isOpen={activeSection === "Branding"}
          onToggle={() =>
            setActiveSection(activeSection === "Branding" ? "" : "Branding")
          }
        >
          <div className="space-y-5">
            {!state.logoUrl ? (
              <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-[#CAC4D0] rounded-3xl bg-[#F4EFF4]/50 cursor-pointer hover:bg-[#F4EFF4] transition-colors group">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-[#6750A4] shadow-sm mb-3 group-hover:scale-110 transition-transform">
                  <FileImage size={24} />
                </div>
                <span className="text-[13px] font-bold text-[#49454F]">
                  Upload Logo
                </span>
                <span className="text-[11px] font-semibold text-[#49454F]/60 mt-1">
                  PNG, JPG or SVG
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="space-y-4">
                <div className="relative p-4 border-2 border-[#EADDFF] rounded-3xl bg-white group flex justify-center">
                  <img
                    src={state.logoUrl}
                    alt="Uploaded sticker logo"
                    className="max-h-24 object-contain"
                  />
                  <button
                    type="button"
                    aria-label="Remove logo"
                    onClick={removeLogo}
                    className="tap-chip absolute -top-3 -right-3 w-8 h-8 bg-[#BA1A1A] text-white rounded-full flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 shadow-md border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#BA1A1A] focus-visible:ring-offset-2"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="logoSizeRange"
                    className="text-[10px] font-bold tracking-widest text-[#6750A4] uppercase block pl-2"
                  >
                    Logo Size ({state.logoSize}px)
                  </label>
                  <input
                    id="logoSizeRange"
                    type="range"
                    min="10"
                    max="60"
                    value={state.logoSize}
                    onChange={(e) =>
                      update({ logoSize: parseInt(e.target.value, 10) })
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <span
                    id="logo-pos-label"
                    className="text-[10px] font-bold tracking-widest text-[#6750A4] uppercase block mb-3 pl-2"
                  >
                    Logo Position
                  </span>
                  <SegmentedControl
                    labelId="logo-pos-label"
                    value={state.logoPosition}
                    onChange={(pos) => update({ logoPosition: pos })}
                    items={["top", "bottom", "left", "right"].map((pos) => ({
                      value: pos,
                      ariaLabel: `Position logo ${pos}`,
                      content: (
                        <span className="font-bold text-[11px] tracking-wide uppercase">
                          {pos}
                        </span>
                      ),
                    }))}
                  />
                </div>
              </div>
            )}
          </div>
        </SurfaceCard>

        {/* Multi-Page Data Section */}
        <SurfaceCard
          icon={Layers}
          title="Multi-Page Data"
          lowSpec={lowSpec}
          isOpen={activeSection === "Multi-Page Data"}
          onToggle={() =>
            setActiveSection(
              activeSection === "Multi-Page Data" ? "" : "Multi-Page Data",
            )
          }
        >
          <div className="space-y-4">
            <div className="p-4 bg-[#F4EFF4] rounded-2xl">
              <ExpressiveToggle
                label="Enable Multi-Page Printing"
                checked={state.multiPageEnabled}
                lowSpec={lowSpec}
                onChange={() =>
                  update({ multiPageEnabled: !state.multiPageEnabled })
                }
              />
            </div>

            {state.multiPageEnabled && (
              <motion.div
                initial={lowSpec ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={lowSpec ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.reveal}
                className="space-y-4"
              >
                  <FloatingInput
                    label="Currency (All Pages)"
                    id="multiPagePriceText"
                    value={state.priceText}
                    onChange={(val) => update({ priceText: val })}
                    placeholder="Rs."
                  />

                  <div className="flex justify-between items-center bg-[#EADDFF] p-2 pl-4 rounded-xl">
                    <span className="text-[11px] font-bold text-[#21005D] uppercase tracking-wider">
                      Pages ({state.pages?.length || 0})
                    </span>
                    <button
                      type="button"
                      onClick={addPage}
                      className="tap-chip px-3 py-1 bg-[#6750A4] text-white rounded-lg text-xs font-bold hover:bg-[#5a468f] border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#21005D]"
                    >
                      + Add Page
                    </button>
                  </div>

                  <div className="scroll-pane space-y-2 max-h-80 overflow-y-auto hidden-scrollbar pr-1">
                    {state.pages?.map((p, index) => (
                      <div
                        key={p.id}
                        className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${
                          state.activePageIndex === index
                            ? "border-[#6750A4] bg-white shadow-sm"
                            : "border-transparent bg-[#F4EFF4] hover:bg-[#EADDFF]/50"
                        }`}
                        onClick={() => selectPage(index)}
                      >
                        <div className="flex justify-between items-center mb-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              selectPage(index);
                            }}
                            className="text-xs font-bold text-[#1C1B1F] bg-transparent border-none p-0 cursor-pointer outline-none focus-visible:underline"
                          >
                            Page {index + 1}
                          </button>
                          {state.pages.length > 1 && (
                            <button
                              type="button"
                              aria-label={`Delete Page ${index + 1}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                removePage(index);
                              }}
                              className="text-[#BA1A1A] hover:bg-[#BA1A1A]/10 p-1.5 rounded-full transition-colors border-none bg-transparent cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#BA1A1A]"
                            >
                              <Trash2 size={14} aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        {state.activePageIndex === index && (
                          <div
                            className="space-y-3 cursor-default"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <FloatingInput
                              label="Line 1 (Item Name)"
                              id={`page-line1-${p.id}`}
                              value={p.line1}
                              onChange={(val) =>
                                updatePageData(index, "line1", val)
                              }
                              placeholder="e.g. ITEM NAME:"
                            />
                            <FloatingInput
                              label="Line 2 (Code/Details)"
                              id={`page-line2-${p.id}`}
                              value={p.line2}
                              onChange={(val) =>
                                updatePageData(index, "line2", val)
                              }
                              placeholder="e.g. STK-9100"
                            />
                            <FloatingInput
                              label="Price Amount"
                              id={`page-price-${p.id}`}
                              value={p.priceAmount}
                              onChange={(val) =>
                                updatePageData(index, "priceAmount", val)
                              }
                              placeholder="1450/-"
                            />
                          </div>
                        )}
                        {state.activePageIndex !== index && (
                          <div className="text-[10px] text-[#49454F] truncate">
                            {p.line1} | {p.line2} | {p.priceAmount}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
          </div>
        </SurfaceCard>
      </div>

      <div className="shrink-0 sticky lg:static bottom-0 z-20 w-full p-4 sm:p-6 bg-[#FDFBFF] border-t border-[#EADDFF]/40 space-y-3">
        {showCalibrationGuide && (
          <div
            role="note"
            className="bg-[#F4EFF4] border border-[#EADDFF] rounded-2xl p-3 text-[11px] text-[#49454F] space-y-1.5 relative"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#6750A4] uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                <Info size={12} aria-hidden="true" />
                Print Calibration & PDF Tip
              </span>
              <button
                type="button"
                aria-label="Dismiss print calibration guide"
                onClick={dismissCalibrationGuide}
                className="p-1 rounded-full text-[#49454F] hover:bg-white transition-colors bg-transparent border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4]"
              >
                <X size={12} aria-hidden="true" />
              </button>
            </div>
            <p className="leading-snug">
              Set <strong className="text-[#1C1B1F]">Scale: Actual Size / 100%</strong>,{" "}
              <strong className="text-[#1C1B1F]">Fit to Page: Off</strong>,{" "}
              <strong className="text-[#1C1B1F]">Margins: None</strong>, and{" "}
              <strong className="text-[#1C1B1F]">Headers &amp; footers: Off</strong>.
            </p>
            <p className="leading-snug text-[#49454F]/90">
              Select <strong className="text-[#1C1B1F]">Media Type: Labels / Heavy</strong> if supported, or choose{" "}
              <strong className="text-[#1C1B1F]">Save as PDF</strong> to verify alignment before printing sheets.
            </p>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={triggerPrint}
            className="tap-btn print-cta flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-[#6750A4] text-white rounded-[20px] font-bold text-[15px] tracking-wide shadow-[0_8px_24px_rgba(103,80,164,0.25)] hover:bg-[#5a468f] cursor-pointer border-none outline-none focus-visible:ring-2 focus-visible:ring-[#21005D] focus-visible:ring-offset-2"
          >
            <Printer size={20} aria-hidden="true" />
            Print Sheet
          </button>
          <button
            type="button"
            aria-label={showCalibrationGuide ? "Hide print tips" : "Show print calibration and PDF tips"}
            aria-expanded={showCalibrationGuide}
            onClick={toggleCalibrationGuide}
            title="Print calibration & Save as PDF guide"
            className={`tap-chip w-13 h-14 shrink-0 rounded-[20px] flex items-center justify-center border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4] ${
              showCalibrationGuide
                ? "bg-[#EADDFF] text-[#21005D]"
                : "bg-[#F4EFF4] text-[#49454F] hover:bg-[#EADDFF]"
            }`}
          >
            <Info size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="sr-only" role="status" aria-live="polite">
          {printStatus}
        </div>
      </div>
    </aside>
  );
}
