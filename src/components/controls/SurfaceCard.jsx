import React from "react";
import { motion } from "framer-motion";
import { MOTION_TRANSITIONS } from "../../constants/motion";

export function SurfaceCard({ icon: Icon, title, children, isOpen, onToggle, lowSpec = false }) {
  return (
    <section
      className="relative group bg-white rounded-[28px] border border-[#EADDFF]/60 shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden shrink-0"
    >
      {/* Ambient hover highlight skipped on low-spec/reduced-motion devices */}
      {!lowSpec && (
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(103,80,164,0.05)_0%,transparent_60%)] opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Accordion Header */}
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="tap-btn w-full flex items-center justify-between p-6 bg-transparent border-none cursor-pointer outline-none relative z-10 rounded-[28px] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#6750A4]"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#EADDFF] text-[#21005D] flex items-center justify-center shadow-inner transition-transform duration-200 group-hover:scale-105" aria-hidden="true">
            <Icon size={20} strokeWidth={2.5} />
          </div>
          <h2 className="text-[15px] font-black text-[#1C1B1F] tracking-widest uppercase text-left">
            {title}
          </h2>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={lowSpec ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.settle}
          aria-hidden="true"
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#6750A4] bg-[#F4EFF4] will-change-transform"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </motion.div>
      </button>

      {/* GPU-composited Accordion Content (avoids height: auto layout reflows) */}
      {isOpen && (
        <motion.div
          initial={lowSpec ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={lowSpec ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.reveal}
        >
          <div className="px-6 pb-6 pt-2 relative z-10 space-y-5">
            {children}
          </div>
        </motion.div>
      )}
    </section>
  );
}
