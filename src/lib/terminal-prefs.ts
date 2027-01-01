/**
 * Client-side terminal preferences (per cashier device / owner workspace).
 *
 * Stored in localStorage and exposed as an external store so React reads them
 * through useSyncExternalStore without hydration mismatches.
 */

export type TerminalFeedbackPrefs = {
  sound: boolean;
  haptic: boolean;
};

/** Default: sound and haptics are both on for a fresh device. */
const DEFAULT_FEEDBACK_PREFS: TerminalFeedbackPrefs = { sound: true, haptic: true };

const usbCache = new Map<string, boolean>();
const usbListeners = new Set<() => void>();
const feedbackCache = new Map<string, TerminalFeedbackPrefs>();
const feedbackListeners = new Set<() => void>();

function usbStorageKey(terminalId: string) {
  return `jaiza.usb.${terminalId}`;
}

function feedbackStorageKey(terminalId: string, pref: keyof TerminalFeedbackPrefs) {
  return `jaiza.${pref}.${terminalId}`;
}

export function getUsbScannerMode(terminalId: string): boolean {
  if (typeof window === "undefined") return false;
  const cached = usbCache.get(terminalId);
  if (cached !== undefined) return cached;
  let enabled = false;
  try {
    enabled = window.localStorage.getItem(usbStorageKey(terminalId)) === "1";
  } catch {
    enabled = false;
  }
  usbCache.set(terminalId, enabled);
  return enabled;
}

export function getServerUsbScannerMode(): boolean {
  return false;
}

export function setUsbScannerMode(terminalId: string, enabled: boolean) {
  usbCache.set(terminalId, enabled);
  try {
    window.localStorage.setItem(usbStorageKey(terminalId), enabled ? "1" : "0");
  } catch {
    // Storage unavailable: the in-memory cache still works for this session.
  }
  usbListeners.forEach((listener) => listener());
}

export function subscribeUsbScannerMode(listener: () => void): () => void {
  usbListeners.add(listener);
  return () => {
    usbListeners.delete(listener);
  };
}

function readFeedbackPref(
  terminalId: string,
  pref: keyof TerminalFeedbackPrefs,
): boolean {
  try {
    // Unset means "on"; only an explicit "0" disables the cue.
    return window.localStorage.getItem(feedbackStorageKey(terminalId, pref)) !== "0";
  } catch {
    return true;
  }
}

export function getFeedbackPrefs(terminalId: string): TerminalFeedbackPrefs {
  if (typeof window === "undefined") return DEFAULT_FEEDBACK_PREFS;
  const cached = feedbackCache.get(terminalId);
  if (cached !== undefined) return cached;
  const prefs: TerminalFeedbackPrefs = {
    sound: readFeedbackPref(terminalId, "sound"),
    haptic: readFeedbackPref(terminalId, "haptic"),
  };
  feedbackCache.set(terminalId, prefs);
  return prefs;
}

export function getServerFeedbackPrefs(): TerminalFeedbackPrefs {
  return DEFAULT_FEEDBACK_PREFS;
}

export function setFeedbackPref(
  terminalId: string,
  pref: keyof TerminalFeedbackPrefs,
  enabled: boolean,
) {
  const current = getFeedbackPrefs(terminalId);
  const next: TerminalFeedbackPrefs = { ...current, [pref]: enabled };
  feedbackCache.set(terminalId, next);
  try {
    window.localStorage.setItem(feedbackStorageKey(terminalId, pref), enabled ? "1" : "0");
  } catch {
    // Storage unavailable: the in-memory cache still works for this session.
  }
  feedbackListeners.forEach((listener) => listener());
}

export function subscribeFeedbackPrefs(listener: () => void): () => void {
  feedbackListeners.add(listener);
  return () => {
    feedbackListeners.delete(listener);
  };
}
