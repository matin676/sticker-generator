export const SCHEMA_VERSION = 1;
export const STATE_STORAGE_KEY = "sticker_pro_state_v1";
export const PRESETS_STORAGE_KEY = "sticker_pro_presets_v1";
export const CALIBRATION_DISMISSED_KEY = "sticker_pro_print_guide_dismissed_v1";

const MAX_INLINE_LOGO_LENGTH = 200_000;

/**
 * Safely reads and parses a versioned JSON payload from localStorage.
 * Returns null if storage is unavailable, corrupted, or version-mismatched.
 */
export function safeReadStorage(key, expectedVersion = SCHEMA_VERSION) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (expectedVersion !== null && parsed.schemaVersion !== expectedVersion) {
      return null;
    }
    return parsed.data ?? null;
  } catch {
    return null;
  }
}

/**
 * Safely writes a versioned JSON payload to localStorage.
 * Returns true if persisted, false if storage is blocked or full.
 */
export function safeWriteStorage(key, data, version = SCHEMA_VERSION) {
  if (typeof window === "undefined") return false;
  try {
    const payload = JSON.stringify({ schemaVersion: version, data });
    window.localStorage.setItem(key, payload);
    return true;
  } catch {
    return false;
  }
}

/**
 * Safely removes a key from localStorage.
 */
export function safeRemoveStorage(key) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors in private browsing or restricted contexts.
  }
}

/**
 * Persists app state while protecting localStorage quota from large base64 logos.
 */
export function persistAppState(state) {
  const compactLogo =
    typeof state.logoUrl === "string" && state.logoUrl.length <= MAX_INLINE_LOGO_LENGTH
      ? state.logoUrl
      : "";

  const candidate = compactLogo === state.logoUrl ? state : { ...state, logoUrl: compactLogo };
  if (safeWriteStorage(STATE_STORAGE_KEY, candidate)) {
    return true;
  }

  // Fallback: retry without logoUrl if quota was tight.
  if (candidate.logoUrl) {
    return safeWriteStorage(STATE_STORAGE_KEY, { ...candidate, logoUrl: "" });
  }
  return false;
}
