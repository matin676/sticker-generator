/**
 * Checks optional device/OS hints to reduce non-essential visual effects
 * on older 4GB RAM / low-core machines or when reduced motion is preferred.
 */
export function getPerformanceHints() {
  if (typeof window === "undefined") {
    return { isLowSpec: false, prefersReducedMotion: false };
  }

  let prefersReducedMotion = false;
  try {
    prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    prefersReducedMotion = false;
  }

  let lowCpu = false;
  let lowMemory = false;
  try {
    if (typeof navigator !== "undefined") {
      if (typeof navigator.hardwareConcurrency === "number") {
        lowCpu = navigator.hardwareConcurrency <= 4;
      }
      if (typeof navigator.deviceMemory === "number") {
        lowMemory = navigator.deviceMemory <= 4;
      }
    }
  } catch {
    // Optional navigator hints unavailable.
  }

  return {
    isLowSpec: prefersReducedMotion || lowCpu || lowMemory,
    prefersReducedMotion,
  };
}
