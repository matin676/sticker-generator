import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { cn } from "../../utils/classNames";
import { MOTION_TRANSITIONS } from "../../constants/motion";

const STEPPER_HOLD_DELAY_MS = 360;
const STEPPER_REPEAT_INTERVAL_MS = 75;

function clampNumber(val, min, max) {
  let next = val;
  if (typeof min === "number") next = Math.max(min, next);
  if (typeof max === "number") next = Math.min(max, next);
  return next;
}

export function FloatingInput({
  label,
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  max,
  step,
}) {
  const isNumber = type === "number";
  const [draft, setDraft] = useState(null);

  const displayedValue = isNumber
    ? draft !== null
      ? draft
      : value === undefined || value === null
        ? ""
        : String(value)
    : value;

  const handleChange = (e) => {
    const raw = e.target.value;
    if (!isNumber) {
      onChange(raw);
      return;
    }

    setDraft(raw);
    if (raw === "" || raw === "-" || raw.endsWith(".")) return;
    const parsed = parseFloat(raw);
    if (Number.isFinite(parsed)) {
      onChange(clampNumber(parsed, min, max));
    }
  };

  const handleFocus = () => {
    if (isNumber) {
      setDraft(value === undefined || value === null ? "" : String(value));
    }
  };

  const handleBlur = () => {
    if (!isNumber) return;
    const parsed = parseFloat(draft ?? "");
    const fallback = typeof min === "number" ? min : 0;
    const finalVal = Number.isFinite(parsed)
      ? clampNumber(parsed, min, max)
      : fallback;
    onChange(finalVal);
    setDraft(null);
  };

  return (
    <div className="relative group flex-1 min-w-0">
      <input
        type={type}
        id={id}
        value={displayedValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step ?? (isNumber ? "any" : undefined)}
        className={cn(
          "w-full h-14 px-4 pt-4 pb-1 text-sm font-semibold text-[#1C1B1F] bg-[#F4EFF4]",
          "rounded-2xl border-none outline-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "focus:bg-white focus:ring-2 focus:ring-[#6750A4] touch-manipulation",
          isNumber && "tabular-nums",
        )}
      />
      <label
        htmlFor={id}
        className="absolute left-4 top-2 text-[10px] font-bold tracking-widest text-[#6750A4] uppercase pointer-events-none truncate max-w-[calc(100%-2rem)]"
      >
        {label}
      </label>
    </div>
  );
}

function roundToStep(val, stepSize) {
  if (Number.isInteger(stepSize)) return Math.round(val);
  const decimals = (String(stepSize).split(".")[1] || "").length;
  const factor = 10 ** decimals;
  return Math.round(val * factor) / factor;
}

export function ExpressiveStepper({
  label,
  id,
  value,
  min,
  max,
  step = 1,
  onChange,
}) {
  const [draft, setDraft] = useState(null);
  const [pressedDir, setPressedDir] = useState(null);

  const isFractional = !Number.isInteger(step);
  const latestValueRef = useRef(Number(value));
  latestValueRef.current = Number(value);
  const holdTimeoutRef = useRef(null);
  const holdIntervalRef = useRef(null);
  const didHoldRepeatRef = useRef(false);

  const clearHoldTimers = useCallback(() => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    setPressedDir(null);
  }, []);

  useEffect(() => clearHoldTimers, [clearHoldTimers]);

  const applyStep = useCallback(
    (dir) => {
      setDraft(null);
      const current = latestValueRef.current;
      const rawNext = current + dir * step;
      const next = roundToStep(Math.min(max, Math.max(min, rawNext)), step);
      if (next !== current) {
        latestValueRef.current = next;
        onChange(next);
      }
      return next;
    },
    [max, min, step, onChange],
  );

  const startHold = (dir, e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((dir < 0 && Number(value) <= min) || (dir > 0 && Number(value) >= max)) {
      return;
    }
    clearHoldTimers();
    didHoldRepeatRef.current = false;
    setPressedDir(dir);

    holdTimeoutRef.current = setTimeout(() => {
      didHoldRepeatRef.current = true;
      applyStep(dir);
      holdIntervalRef.current = setInterval(() => {
        const next = applyStep(dir);
        if ((dir < 0 && next <= min) || (dir > 0 && next >= max)) {
          clearHoldTimers();
        }
      }, STEPPER_REPEAT_INTERVAL_MS);
    }, STEPPER_HOLD_DELAY_MS);
  };

  const handleStepClick = (dir) => {
    if (didHoldRepeatRef.current) {
      didHoldRepeatRef.current = false;
      return;
    }
    applyStep(dir);
  };

  const handleInputChange = (e) => {
    const raw = e.target.value;
    setDraft(raw);
    if (raw === "" || raw === "-" || raw.endsWith(".")) return;
    const v = isFractional ? parseFloat(raw) : parseInt(raw, 10);
    if (Number.isFinite(v) && v >= min && v <= max) {
      onChange(roundToStep(v, step));
    }
  };

  const commitDraft = () => {
    if (draft === null) return;
    const v = isFractional ? parseFloat(draft) : parseInt(draft, 10);
    const finalVal = Number.isFinite(v)
      ? roundToStep(Math.min(max, Math.max(min, v)), step)
      : value;
    onChange(finalVal);
    setDraft(null);
  };

  return (
    <div className="flex-1 relative group min-w-0 h-14">
      <label
        htmlFor={id}
        className="absolute left-4 top-2 text-[10px] font-bold tracking-widest text-[#6750A4] uppercase pointer-events-none z-10 truncate max-w-[calc(100%-2rem)]"
      >
        {label}
      </label>
      <div className="flex items-center bg-[#F4EFF4] rounded-2xl h-14 w-full pt-4 pb-1 px-1 overflow-hidden transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#6750A4]">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onPointerDown={(e) => startHold(-1, e)}
          onPointerUp={clearHoldTimers}
          onPointerCancel={clearHoldTimers}
          onPointerLeave={clearHoldTimers}
          onBlur={clearHoldTimers}
          onClick={() => handleStepClick(-1)}
          disabled={Number(value) <= min}
          style={pressedDir === -1 ? { transform: "scale(0.94)" } : undefined}
          className="tap-chip w-9 shrink-0 h-full flex items-center justify-center rounded-xl bg-transparent text-[#49454F] hover:bg-[#EADDFF] hover:text-[#21005D] disabled:opacity-35 disabled:cursor-not-allowed border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4]"
        >
          <Minus size={15} strokeWidth={2.5} aria-hidden="true" />
        </button>
        <input
          type="number"
          id={id}
          value={draft !== null ? draft : value}
          min={min}
          max={max}
          step={step}
          onFocus={() => setDraft(String(value))}
          onChange={handleInputChange}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          className="flex-1 min-w-0 w-full text-center text-sm font-semibold tabular-nums text-[#1C1B1F] bg-transparent border-none outline-none p-0 m-0 leading-none"
        />
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onPointerDown={(e) => startHold(1, e)}
          onPointerUp={clearHoldTimers}
          onPointerCancel={clearHoldTimers}
          onPointerLeave={clearHoldTimers}
          onBlur={clearHoldTimers}
          onClick={() => handleStepClick(1)}
          disabled={Number(value) >= max}
          style={pressedDir === 1 ? { transform: "scale(0.94)" } : undefined}
          className="tap-chip w-9 shrink-0 h-full flex items-center justify-center rounded-xl bg-transparent text-[#49454F] hover:bg-[#EADDFF] hover:text-[#21005D] disabled:opacity-35 disabled:cursor-not-allowed border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4]"
        >
          <Plus size={15} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function ExpressiveToggle({ checked, onChange, label, lowSpec = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      onClick={onChange}
      className="tap-btn w-full flex items-center justify-between gap-3 cursor-pointer group bg-transparent border-none p-0 text-left outline-none rounded-xl focus-visible:ring-2 focus-visible:ring-[#6750A4] focus-visible:ring-offset-2"
    >
      <span className="text-[12px] font-semibold text-[#49454F] group-hover:text-[#1C1B1F] transition-colors">
        {label}
      </span>
      <div
        aria-hidden="true"
        className={cn(
          "w-12 h-7 shrink-0 rounded-full p-1 flex items-center transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          checked ? "bg-[#6750A4]" : "bg-[#CAC4D0]",
        )}
      >
        <motion.div
          initial={false}
          animate={
            lowSpec
              ? { x: checked ? 20 : 0 }
              : {
                  x: checked ? 20 : 0,
                  scaleX: [1, 1.14, 1],
                  scaleY: [1, 0.9, 1],
                }
          }
          transition={lowSpec ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.settle}
          className="w-5 h-5 rounded-full shadow-sm bg-white will-change-transform"
        />
      </div>
    </button>
  );
}

export function SegmentedControl({ labelId, items, value, onChange }) {
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === value),
  );

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="bg-[#F4EFF4] p-1.5 rounded-[20px]"
    >
      <div className="relative flex w-full">
        <span
          aria-hidden="true"
          className="segmented-indicator absolute inset-y-0 left-0 bg-white rounded-2xl shadow-sm pointer-events-none"
          style={{
            width: `${100 / items.length}%`,
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
          }}
        />
        {items.map((item) => {
          const isActive = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              aria-label={item.ariaLabel}
              aria-pressed={isActive}
              onClick={() => onChange(item.value)}
              className={cn(
                "tap-chip relative z-10 flex-1 flex justify-center items-center py-2.5 rounded-2xl border-none outline-none cursor-pointer bg-transparent focus-visible:ring-2 focus-visible:ring-[#6750A4]",
                isActive
                  ? "text-[#6750A4]"
                  : "text-[#49454F] hover:text-[#1C1B1F]",
              )}
            >
              {item.content}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ExpressiveSelect({ label, id, value, onChange, options }) {
  return (
    <div className="relative group flex-1 min-w-0">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-14 px-4 pt-4 pb-1 pr-9 text-sm font-semibold text-[#1C1B1F] bg-[#F4EFF4]
          rounded-2xl border-none outline-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]
          focus:bg-white focus:ring-2 focus:ring-[#6750A4]
          appearance-none cursor-pointer touch-manipulation"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <label
        htmlFor={id}
        className="absolute left-4 top-2 text-[10px] font-bold tracking-widest text-[#6750A4] uppercase pointer-events-none"
      >
        {label}
      </label>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#49454F]" aria-hidden="true">
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
    </div>
  );
}
