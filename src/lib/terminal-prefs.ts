/**
 * Client-side terminal preferences (per cashier device / owner workspace).
 *
 * Stored in localStorage and exposed as an external store so React reads them
 * through useSyncExternalStore without hydration mismatches.
 */

const usbCache = new Map<string, boolean>();
const usbListeners = new Set<() => void>();

function usbStorageKey(terminalId: string) {
  return `jaiza.usb.${terminalId}`;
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
