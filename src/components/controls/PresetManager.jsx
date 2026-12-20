import React, { useState, useRef, useEffect } from "react";
import { BookmarkPlus, Check, Pencil, RotateCcw, Trash2, X } from "lucide-react";
import { BUILTIN_PRESETS } from "../../constants/presets";

export function PresetManager({
  savedPresets,
  onApplyPreset,
  onSavePreset,
  onRenamePreset,
  onDeletePreset,
  onResetDefaults,
  lowSpec = false,
}) {
  const [presetName, setPresetName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [activePresetId, setActivePresetId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const feedbackTimerRef = useRef(null);

  const showFeedback = (msg) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setFeedback(""), 1400);
  };

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const handleSaveSubmit = (e) => {
    e.preventDefault();
    onSavePreset(presetName);
    setPresetName("");
    setIsSaving(false);
    showFeedback("Saved!");
  };

  const handleApply = (preset) => {
    setActivePresetId(preset.id);
    onApplyPreset(preset);
    showFeedback("Applied");
  };

  const commitRename = (id) => {
    if (editingName.trim()) {
      onRenamePreset(id, editingName.trim());
      showFeedback("Renamed");
    }
    setEditingId(null);
    setEditingName("");
  };

  const handleDelete = (id) => {
    if (activePresetId === id) setActivePresetId(null);
    onDeletePreset(id);
    showFeedback("Deleted");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] font-bold tracking-widest text-[#6750A4] uppercase pl-1">
            Quick Templates
          </span>
          {feedback && (
            <span
              role="status"
              aria-live="polite"
              className="preset-enter px-2 py-0.5 rounded-full bg-[#EADDFF] text-[#21005D] text-[10px] font-bold"
            >
              {feedback}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsSaving((prev) => !prev)}
            className="tap-chip flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EADDFF] text-[#21005D] text-[11px] font-bold hover:bg-[#dec7ff] border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4]"
          >
            <BookmarkPlus size={13} aria-hidden="true" />
            Save Preset
          </button>
          <button
            type="button"
            onClick={() => {
              setActivePresetId(null);
              onResetDefaults();
            }}
            title="Restore default A4 sheet layout (keeps saved presets)"
            className="tap-chip flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F4EFF4] text-[#49454F] text-[11px] font-bold hover:bg-[#e7e0ec] hover:text-[#1C1B1F] border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4]"
          >
            <RotateCcw size={12} aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {isSaving && (
        <form onSubmit={handleSaveSubmit} className="preset-enter flex gap-2 bg-[#F4EFF4] p-2 rounded-2xl">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Preset name (e.g. Silk Saree 65-up)"
            aria-label="New preset name"
            maxLength={40}
            className="flex-1 min-w-0 bg-white rounded-xl px-3 py-2 text-xs font-semibold text-[#1C1B1F] border-none outline-none focus:ring-2 focus:ring-[#6750A4] transition-colors duration-200"
          />
          <button
            type="submit"
            aria-label="Confirm save preset"
            className="tap-chip px-3 py-2 bg-[#6750A4] text-white rounded-xl text-xs font-bold hover:bg-[#5a468f] border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#21005D]"
          >
            Save
          </button>
          <button
            type="button"
            aria-label="Cancel saving preset"
            onClick={() => {
              setIsSaving(false);
              setPresetName("");
            }}
            className="tap-chip p-2 bg-white text-[#49454F] rounded-xl hover:bg-[#e7e0ec] border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4]"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {BUILTIN_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleApply(preset)}
              className={`tap-chip px-3 py-1.5 rounded-xl text-[11px] font-semibold border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4] ${
                isActive
                  ? "bg-[#6750A4] text-white"
                  : "bg-[#F4EFF4] hover:bg-[#EADDFF] text-[#1C1B1F] hover:text-[#21005D]"
              }`}
            >
              {preset.name}
            </button>
          );
        })}
      </div>

      {savedPresets.length > 0 && (
        <div className="space-y-2 pt-1">
          <span className="text-[10px] font-bold tracking-widest text-[#49454F] uppercase block pl-1">
            Your Saved Presets
          </span>
          <div className="scroll-pane space-y-1.5 max-h-44 overflow-y-auto hidden-scrollbar pr-0.5">
            {savedPresets.map((preset, index) => {
              const isActive = activePresetId === preset.id;
              return (
                <div
                  key={preset.id}
                  style={
                    !lowSpec && index < 6
                      ? { animationDelay: `${index * 25}ms` }
                      : undefined
                  }
                  className={`preset-enter flex items-center justify-between gap-2 rounded-xl px-3 py-2 transition-colors duration-200 ${
                    isActive ? "bg-[#EADDFF]" : "bg-[#F4EFF4]"
                  }`}
                >
                  {editingId === preset.id ? (
                    <div className="flex-1 flex items-center gap-1.5 min-w-0">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitRename(preset.id);
                          if (e.key === "Escape") {
                            setEditingId(null);
                            setEditingName("");
                          }
                        }}
                        aria-label="Rename preset"
                        maxLength={40}
                        className="flex-1 min-w-0 bg-white rounded-lg px-2 py-1 text-xs font-semibold text-[#1C1B1F] border-none outline-none focus:ring-2 focus:ring-[#6750A4]"
                      />
                      <button
                        type="button"
                        aria-label="Save preset name"
                        onClick={() => commitRename(preset.id)}
                        className="tap-chip p-1.5 rounded-lg bg-[#6750A4] text-white border-none cursor-pointer"
                      >
                        <Check size={12} aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleApply(preset)}
                        className={`tap-chip flex-1 min-w-0 text-left text-xs font-semibold truncate bg-transparent border-none p-0 cursor-pointer outline-none focus-visible:underline ${
                          isActive ? "text-[#21005D]" : "text-[#1C1B1F] hover:text-[#6750A4]"
                        }`}
                        title={`Apply preset: ${preset.name}`}
                      >
                        {preset.name}
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={`Rename ${preset.name}`}
                          onClick={() => {
                            setEditingId(preset.id);
                            setEditingName(preset.name);
                          }}
                          className="tap-chip p-1.5 rounded-lg text-[#49454F] hover:bg-white hover:text-[#6750A4] bg-transparent border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4]"
                        >
                          <Pencil size={12} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${preset.name}`}
                          onClick={() => handleDelete(preset.id)}
                          className="tap-chip p-1.5 rounded-lg text-[#BA1A1A] hover:bg-[#F9DEDC] bg-transparent border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#BA1A1A]"
                        >
                          <Trash2 size={12} aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
