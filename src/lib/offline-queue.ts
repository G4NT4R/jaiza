/**
 * Client-side store for visits credited while the counter is offline.
 *
 * The queue lives in localStorage (one key per terminal) and is exposed as an
 * external store so components can read it through useSyncExternalStore without
 * hydration mismatches. Every op carries a client-generated reference, which the
 * API uses as an idempotency key: replaying a queued visit never counts twice.
 */

export type OfflineOp = { reference: string; code: string; createdAt: number };

const EMPTY: OfflineOp[] = [];
const cache = new Map<string, OfflineOp[]>();
const listeners = new Map<string, Set<() => void>>();

function storageKey(terminalId: string) {
  return `jaiza.offline.${terminalId}`;
}

function isOfflineOp(value: unknown): value is OfflineOp {
  if (!value || typeof value !== "object") return false;
  const op = value as Partial<OfflineOp>;
  return typeof op.reference === "string" && typeof op.code === "string";
}

function readFromStorage(terminalId: string): OfflineOp[] {
  try {
    const raw = window.localStorage.getItem(storageKey(terminalId));
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed.filter(isOfflineOp);
  } catch {
    return EMPTY;
  }
}

/** Stable snapshot: returns the same array reference until the queue actually changes. */
export function getOfflineQueue(terminalId: string): OfflineOp[] {
  if (typeof window === "undefined") return EMPTY;
  let ops = cache.get(terminalId);
  if (!ops) {
    ops = readFromStorage(terminalId);
    cache.set(terminalId, ops);
  }
  return ops;
}

export function getServerOfflineQueue(): OfflineOp[] {
  return EMPTY;
}

export function setOfflineQueue(terminalId: string, ops: OfflineOp[]) {
  cache.set(terminalId, ops);
  try {
    if (ops.length === 0) window.localStorage.removeItem(storageKey(terminalId));
    else window.localStorage.setItem(storageKey(terminalId), JSON.stringify(ops));
  } catch {
    // Storage unavailable (private mode): the in-memory cache still works for this session.
  }
  listeners.get(terminalId)?.forEach((listener) => listener());
}

export function subscribeOfflineQueue(terminalId: string, listener: () => void): () => void {
  let set = listeners.get(terminalId);
  if (!set) {
    set = new Set();
    listeners.set(terminalId, set);
  }
  set.add(listener);
  return () => {
    set.delete(listener);
  };
}

export function appendOfflineOp(terminalId: string, op: OfflineOp) {
  setOfflineQueue(terminalId, [...getOfflineQueue(terminalId), op]);
}

/* ------------------------------------------------------------------ */
/* navigator.onLine as an external store                               */
/* ------------------------------------------------------------------ */

export function subscribeOnline(listener: () => void): () => void {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

export function getOnlineStatus(): boolean {
  return navigator.onLine;
}

export function getServerOnlineStatus(): boolean {
  return true;
}
