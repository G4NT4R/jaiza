"use client";

import jsQR from "jsqr";
import {
  CalendarCheck,
  Camera,
  CameraOff,
  Check,
  Clock,
  CloudOff,
  Gift,
  Medal,
  Plus,
  QrCode,
  RefreshCw,
  ScanBarcode,
  Search,
  Sparkles,
  Undo2,
  Vibrate,
  VibrateOff,
  Volume2,
  VolumeX,
  WifiOff,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { clsx } from "clsx";
import { StampGrid } from "@/components/loyalty-card";
import { Spinner } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { normalizeHex } from "@/lib/brand";
import { formatRelative, intlLocale, unitLabel } from "@/lib/format";
import { useI18n } from "@/lib/i18n/provider";
import type { ClientSnapshot, DayStats } from "@/lib/loyalty";
import {
  isHappyHourActive,
  previewVisitAmount,
  type RuleProgram,
} from "@/lib/program-rules";
import {
  appendOfflineOp,
  getOfflineQueue,
  getOnlineStatus,
  getServerOfflineQueue,
  getServerOnlineStatus,
  setOfflineQueue,
  subscribeOfflineQueue,
  subscribeOnline,
} from "@/lib/offline-queue";
import {
  getFeedbackPrefs,
  getServerFeedbackPrefs,
  getServerUsbScannerMode,
  getUsbScannerMode,
  setFeedbackPref,
  setUsbScannerMode,
  subscribeFeedbackPrefs,
  subscribeUsbScannerMode,
  type TerminalFeedbackPrefs,
} from "@/lib/terminal-prefs";
import { emitTerminalFeedback } from "@/lib/terminal-feedback";

type TerminalReward = { id: string; title: string; cost: number };
type ShortCodeMatch = { code: string; balance: number };

type TerminalProps = {
  terminalId: string;
  merchantName: string;
  brandColor: string;
  mode: "stamps" | "points";
  creditAmount: number;
  stampGoal: number;
  rewards: TerminalReward[];
  /** Location timezone and programme rules used to preview happy hour and tier bonuses. */
  timeZone: string;
  rules: RuleProgram;
  /** Visits and rewards already recorded today in the location timezone. */
  initialDayStats: DayStats;
};

type Flash = { tone: "success" | "error" | "info" | "warning"; text: string };
type CameraState = "off" | "starting" | "on" | "error";
type LastCredit = { code: string; transactionId: string; amount: number; expiresAt: number };

const UNDO_WINDOW_MS = 30_000;

function genRef(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** "c 7k2 m9q" -> "C-7K2M9Q". Mirrors normalizeClientCode on the server. */
function normalizeManual(raw: string): string {
  let s = raw.trim().toUpperCase().replace(/^JAIZA:/, "");
  s = s.replace(/^C[\s-]?/, "").replace(/[^A-Z0-9]/g, "");
  if (!s) return "";
  return `C-${s.slice(0, 6)}`;
}

/** Accepts the client's card QR ("JAIZA:C-7K2M9Q") or a raw typed code. Returns "" when not a card. */
function codeFromScan(raw: string): string {
  const text = raw.trim();
  const match = text.match(/^JAIZA:\s*(C-[A-Z0-9]{4,6})$/i);
  if (match) return match[1].toUpperCase();
  if (/^(C-?)?[A-Z0-9]{5,6}$/i.test(text.replace(/\s+/g, ""))) {
    const normalized = normalizeManual(text);
    return normalized.length === 8 ? normalized : "";
  }
  return "";
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function apiErrorText(json: Record<string, unknown>, fallback: string): string {
  return typeof json.message === "string" && json.message.length > 0 ? json.message : fallback;
}

export function CashierTerminal({
  terminalId,
  merchantName,
  brandColor,
  mode,
  creditAmount,
  stampGoal,
  rewards,
  timeZone,
  rules,
  initialDayStats,
}: TerminalProps) {
  const { locale, t } = useI18n();
  const m = t.cashier.terminal;
  const color = normalizeHex(brandColor);
  const isStamps = mode === "stamps";
  const creditUnit = unitLabel(mode, creditAmount, locale);

  const [codeInput, setCodeInput] = useState("");
  const [client, setClientState] = useState<ClientSnapshot | null>(null);
  const [busy, setBusy] = useState<"lookup" | "credit" | "redeem" | "undo" | null>(null);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [camera, setCamera] = useState<CameraState>("off");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  // Clock kept out of render so the happy-hour preview stays pure; refreshed every 30 s.
  const [now, setNow] = useState(0);
  const [dayStats, setDayStats] = useState<DayStats>(initialDayStats);
  const [lastCredit, setLastCredit] = useState<LastCredit | null>(null);
  const [undoNow, setUndoNow] = useState(0);
  const [codeMatches, setCodeMatches] = useState<ShortCodeMatch[]>([]);

  // Online status and the offline queue are external stores (navigator + localStorage).
  const online = useSyncExternalStore(subscribeOnline, getOnlineStatus, getServerOnlineStatus);
  const subscribeQueue = useCallback(
    (onChange: () => void) => subscribeOfflineQueue(terminalId, onChange),
    [terminalId],
  );
  const queueSnapshot = useCallback(() => getOfflineQueue(terminalId), [terminalId]);
  const queue = useSyncExternalStore(subscribeQueue, queueSnapshot, getServerOfflineQueue);
  const scannerSnapshot = useCallback(() => getUsbScannerMode(terminalId), [terminalId]);
  const scannerMode = useSyncExternalStore(
    subscribeUsbScannerMode,
    scannerSnapshot,
    getServerUsbScannerMode,
  );
  const feedbackSnapshot = useCallback(() => getFeedbackPrefs(terminalId), [terminalId]);
  const feedbackPrefs = useSyncExternalStore(
    subscribeFeedbackPrefs,
    feedbackSnapshot,
    getServerFeedbackPrefs,
  );

  const clientRef = useRef<ClientSnapshot | null>(null);
  const syncingRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const decodedRef = useRef(false);
  const invalidNoticeRef = useRef(0);
  const busyRef = useRef(false);
  const cameraAttemptRef = useRef(0);
  const lastDecodeRef = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scannerBufferRef = useRef("");

  const setClient = useCallback((next: ClientSnapshot | null) => {
    clientRef.current = next;
    setClientState(next);
  }, []);

  /* ---------------- Day counter & undo timer ---------------- */

  const refreshDayStats = useCallback(async () => {
    try {
      const response = await fetch("/api/cashier/day", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const json = await readJson(response);
      if (!response.ok || json.ok !== true) return;
      const stats = json.stats as Partial<DayStats> | undefined;
      if (stats && typeof stats.visits === "number" && typeof stats.rewards === "number") {
        setDayStats({ visits: stats.visits, rewards: stats.rewards });
      }
    } catch {
      // Keep the last known counters when the network is unavailable.
    }
  }, []);

  useEffect(() => {
    if (!lastCredit) return;
    const tick = () => {
      const current = Date.now();
      setUndoNow(current);
      if (current >= lastCredit.expiresAt) setLastCredit(null);
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [lastCredit]);

  /* ---------------- Camera lifecycle ---------------- */

  const stopCamera = useCallback(() => {
    cameraAttemptRef.current += 1;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    const video = videoRef.current;
    if (video) {
      video.pause?.();
      video.srcObject = null;
    }
    setCamera("off");
  }, []);

  useEffect(() => {
    return () => {
      cameraAttemptRef.current += 1;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  // The preview <video> only mounts once a camera attempt starts, so attach the
  // stream and call play() as soon as it is available (Safari/iOS need playsInline).
  useEffect(() => {
    if (camera !== "on") return;
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    if (video.srcObject !== stream) video.srcObject = stream;
    video.muted = true;
    void video.play().catch(() => {
      // Autoplay policies can reject play(); the next frame retries via the scan loop.
    });
  }, [camera]);

  /* ---------------- Lookup ---------------- */

  const lookup = useCallback(
    async (rawCode: string, source: "manual" | "scan" = "manual") => {
      if (busyRef.current) return;
      scannerBufferRef.current = "";
      const code = normalizeManual(rawCode);
      if (code.slice(2).length < 3) {
        setFlash({ tone: "error", text: m.lookup.shortCode });
        emitTerminalFeedback(terminalId, "error");
        return;
      }
      busyRef.current = true;
      setBusy("lookup");
      setFlash(null);
      try {
        const response = await fetch("/api/cashier/lookup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          cache: "no-store",
          body: JSON.stringify({ code }),
        });
        const json = await readJson(response);
        if (!response.ok || json.ok !== true) {
          setClient(null);
          setCodeMatches([]);
          setFlash({
            tone: "error",
            text:
              response.status === 401
                ? m.lookup.sessionExpired
                : apiErrorText(json, m.lookup.fallback),
          });
          emitTerminalFeedback(terminalId, "error");
          return;
        }
        const found = (json.client ?? null) as ClientSnapshot | null;
        if (found) {
          setClient(found);
          setCodeInput(found.code);
          setCodeMatches([]);
          setFlash(
            source === "scan"
              ? { tone: "success", text: m.lookup.scanned(found.code) }
              : null,
          );
          emitTerminalFeedback(terminalId, source === "scan" ? "success" : "info");
          return;
        }
        const matches = Array.isArray(json.matches) ? (json.matches as ShortCodeMatch[]) : [];
        if (matches.length > 0) {
          setClient(null);
          setCodeMatches(matches);
          setFlash({ tone: "info", text: m.lookup.multiple(matches.length) });
          emitTerminalFeedback(terminalId, "info");
          return;
        }
        setClient(null);
        setCodeMatches([]);
        setFlash({ tone: "error", text: m.lookup.fallback });
        emitTerminalFeedback(terminalId, "error");
      } catch {
        setClient(null);
        setCodeMatches([]);
        setFlash({
          tone: "error",
          text: m.lookup.network,
        });
        emitTerminalFeedback(terminalId, "error");
      } finally {
        busyRef.current = false;
        setBusy(null);
      }
    },
    [setClient, m, terminalId],
  );

  /* ---------------- Camera scanning ---------------- */

  const lookupRef = useRef(lookup);
  useEffect(() => {
    lookupRef.current = lookup;
  }, [lookup]);

  // USB barcode scanners act as keyboards: type the code then press Enter.
  // When the mode is on, keys typed outside the code field are captured into
  // the field, and Enter submits the lookup without clicking the button.
  useEffect(() => {
    if (!scannerMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "Enter") {
        const buffered = scannerBufferRef.current;
        if (buffered.length > 0) {
          event.preventDefault();
          scannerBufferRef.current = "";
          void lookupRef.current(buffered, "manual");
        }
        return;
      }
      if (event.key.length !== 1 || !/^[a-zA-Z0-9-]$/.test(event.key)) return;
      event.preventDefault();
      const next = (scannerBufferRef.current + event.key.toUpperCase()).slice(0, 12);
      scannerBufferRef.current = next;
      setCodeInput(next);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [scannerMode]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setFlash(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCamera("error");
      setCameraError(m.camera.unsupported);
      return;
    }
    setCamera("starting");
    decodedRef.current = false;
    lastDecodeRef.current = 0;
    const attempt = cameraAttemptRef.current + 1;
    cameraAttemptRef.current = attempt;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      // The user may have stopped (or the component unmounted) while the prompt was open.
      if (attempt !== cameraAttemptRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const preview = videoRef.current;
      if (preview) {
        preview.srcObject = stream;
        preview.muted = true;
        await preview.play().catch(() => {
          // Autoplay rejection is retried by the effect below once the state flips to "on".
        });
      }
      if (attempt !== cameraAttemptRef.current) return;
      setCamera("on");

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });

      const tick = () => {
        if (decodedRef.current || attempt !== cameraAttemptRef.current) return;
        const video = videoRef.current;
        if (!video || !ctx) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }
        // If the browser paused the preview (autoplay/tab switch), resume it before decoding.
        if (video.paused && video.srcObject) {
          void video.play().catch(() => {});
        }
        if (video.readyState < 2 || video.videoWidth === 0) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }
        const nowMs = performance.now();
        if (nowMs - lastDecodeRef.current < 70) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }
        lastDecodeRef.current = nowMs;
        const scale = Math.min(1, 800 / video.videoWidth);
        const width = Math.max(1, Math.round(video.videoWidth * scale));
        const height = Math.max(1, Math.round(video.videoHeight * scale));
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(video, 0, 0, width, height);
        const image = ctx.getImageData(0, 0, width, height);
        const found = jsQR(image.data, width, height, { inversionAttempts: "attemptBoth" });
        if (found && found.data) {
          const code = codeFromScan(found.data);
          if (code) {
            decodedRef.current = true;
            stopCamera();
            void lookupRef.current(code, "scan");
            return;
          }
          const now = Date.now();
          if (now - invalidNoticeRef.current > 2500) {
            invalidNoticeRef.current = now;
            setFlash({
              tone: "warning",
              text: m.camera.notCard,
            });
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch (error) {
      if (attempt !== cameraAttemptRef.current) return;
      const name = (error as { name?: string })?.name ?? "";
      setCamera("error");
      setCameraError(
        name === "NotAllowedError" || name === "SecurityError"
          ? m.camera.denied
          : name === "NotFoundError" || name === "OverconstrainedError"
            ? m.camera.notFound
            : m.camera.openFailed,
      );
    }
  }, [stopCamera, m]);

  /* ---------------- Online / offline queue ---------------- */

  const syncQueue = useCallback(async () => {
    const ops = getOfflineQueue(terminalId);
    if (ops.length === 0 || syncingRef.current) return;
    syncingRef.current = true;
    setSyncing(true);
    try {
      const response = await fetch("/api/cashier/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ ops: ops.map(({ code, reference }) => ({ code, reference })) }),
      });
      const json = await readJson(response);
      if (!response.ok || json.ok !== true || !Array.isArray(json.results)) {
        if (response.status === 401) {
          setFlash({ tone: "error", text: m.sync.expired });
        } else {
          setFlash({ tone: "error", text: apiErrorText(json, m.sync.failed) });
        }
        emitTerminalFeedback(terminalId, "error");
        return;
      }
      const results = json.results as {
        reference: string;
        status: "credited" | "duplicate" | "rejected";
        snapshot?: ClientSnapshot;
        message?: string;
      }[];
      const rejected = results.filter((r) => r.status === "rejected");
      const doneReferences = new Set(
        results.filter((r) => r.status === "credited" || r.status === "duplicate").map((r) => r.reference),
      );
      // Keep anything that was not answered (network cut mid-batch) plus rejected ops are dropped with a notice.
      const remaining = ops.filter((op) => !results.some((r) => r.reference === op.reference));
      setOfflineQueue(terminalId, remaining);
      if (doneReferences.size > 0) void refreshDayStats();

      // Refresh the open client if one of the replayed credits was theirs.
      const current = clientRef.current;
      if (current) {
        const latest = [...results]
          .reverse()
          .find((r) => r.status !== "rejected" && r.snapshot?.code === current.code);
        if (latest?.snapshot) setClient(latest.snapshot);
      }

      const synced = doneReferences.size;
      if (synced > 0 && rejected.length > 0) {
        setFlash({
          tone: "warning",
          text: m.sync.partial(synced, rejected.length, rejected[0]?.message ?? m.sync.unknownCard),
        });
        emitTerminalFeedback(terminalId, "warning");
      } else if (synced > 0) {
        setFlash({
          tone: "success",
          text: m.sync.done(synced),
        });
        emitTerminalFeedback(terminalId, "success");
      } else if (rejected.length > 0) {
        setFlash({ tone: "error", text: rejected[0]?.message ?? m.sync.rejected });
        emitTerminalFeedback(terminalId, "error");
      }
    } catch {
      setFlash({
        tone: "warning",
        text: m.sync.offline,
      });
      emitTerminalFeedback(terminalId, "warning");
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [terminalId, setClient, m, refreshDayStats]);

  // Replay anything left from a previous offline session, and resync as soon as the network returns.
  const syncRef = useRef(syncQueue);
  useEffect(() => {
    syncRef.current = syncQueue;
  }, [syncQueue]);

  useEffect(() => {
    if (online) void syncRef.current();
  }, [online]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);

  /* ---------------- Actions ---------------- */

  async function credit() {
    const current = clientRef.current;
    if (!current || busyRef.current) return;
    const reference = genRef();
    busyRef.current = true;
    setBusy("credit");
    setFlash(null);
    try {
      const response = await fetch("/api/cashier/credit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ code: current.code, reference }),
      });
      const json = await readJson(response);
      if (!response.ok || json.ok !== true) {
        setFlash({
          tone: "error",
          text:
            response.status === 401
              ? m.lookup.sessionExpired
              : apiErrorText(json, m.credit.failed),
        });
        emitTerminalFeedback(terminalId, "error");
        return;
      }
      const result = json.result as {
        status: string;
        snapshot: ClientSnapshot;
        amount: number;
        transactionId: string;
      };
      setClient(result.snapshot);
      const balance = result.snapshot.balance;
      const unit = unitLabel(mode, result.amount, locale);
      setFlash({
        tone: result.status === "duplicate" ? "info" : "success",
        text:
          result.status === "duplicate"
            ? m.credit.duplicate(current.code)
            : m.credit.success(
                result.amount,
                unit,
                current.code,
                balance,
                unitLabel(mode, balance, locale),
              ),
      });
      if (result.status !== "duplicate" && result.transactionId) {
        const stampNow = Date.now();
        setUndoNow(stampNow);
        setLastCredit({
          code: current.code,
          transactionId: result.transactionId,
          amount: result.amount,
          expiresAt: stampNow + UNDO_WINDOW_MS,
        });
      }
      emitTerminalFeedback(terminalId, result.status === "duplicate" ? "info" : "success");
      void refreshDayStats();
    } catch {
      // Network unreachable: queue the credit locally. The reference makes the replay idempotent.
      appendOfflineOp(terminalId, { reference, code: current.code, createdAt: Date.now() });
      setFlash({
        tone: "warning",
        text: m.credit.offline(current.code),
      });
      emitTerminalFeedback(terminalId, "warning");
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }

  async function redeem(reward: TerminalReward) {
    const current = clientRef.current;
    if (!current || busyRef.current) return;
    if (!navigator.onLine) {
      setFlash({
        tone: "error",
        text: m.redeem.offline,
      });
      emitTerminalFeedback(terminalId, "error");
      return;
    }
    busyRef.current = true;
    setBusy("redeem");
    setFlash(null);
    try {
      const response = await fetch("/api/cashier/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ code: current.code, rewardId: reward.id, reference: genRef() }),
      });
      const json = await readJson(response);
      if (!response.ok || json.ok !== true) {
        setFlash({
          tone: "error",
          text:
            response.status === 401
              ? m.lookup.sessionExpired
              : apiErrorText(json, m.redeem.failed),
        });
        emitTerminalFeedback(terminalId, "error");
        return;
      }
      const result = json.result as { snapshot: ClientSnapshot };
      setClient(result.snapshot);
      setFlash({
        tone: "success",
        text: m.redeem.success(
          reward.title,
          current.code,
          reward.cost,
          unitLabel(mode, reward.cost, locale),
          result.snapshot.balance,
        ),
      });
      emitTerminalFeedback(terminalId, "success");
      void refreshDayStats();
    } catch {
      setFlash({
        tone: "error",
        text: m.redeem.network,
      });
      emitTerminalFeedback(terminalId, "error");
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }

  async function undoLast() {
    const target = lastCredit;
    if (!target || busyRef.current) return;
    busyRef.current = true;
    setBusy("undo");
    setFlash(null);
    try {
      const response = await fetch("/api/cashier/undo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ code: target.code, transactionId: target.transactionId }),
      });
      const json = await readJson(response);
      if (!response.ok || json.ok !== true) {
        const errorCode = typeof json.error === "string" ? json.error : "";
        setFlash({
          tone: "error",
          text:
            response.status === 401
              ? m.lookup.sessionExpired
              : errorCode === "undo_expired"
                ? m.undo.expired
                : errorCode === "undo_unavailable"
                  ? m.undo.unavailable
                  : apiErrorText(json, m.undo.failed),
        });
        if (response.status === 409) {
          setLastCredit(null);
          void refreshDayStats();
        }
        emitTerminalFeedback(terminalId, "error");
        return;
      }
      const result = json.result as { status: string; snapshot: ClientSnapshot; amount: number };
      setLastCredit(null);
      if (clientRef.current?.code === target.code) setClient(result.snapshot);
      const reversed = Math.abs(result.amount);
      setFlash({
        tone: result.status === "duplicate" ? "info" : "success",
        text:
          result.status === "duplicate"
            ? m.undo.alreadyUndone(target.code)
            : m.undo.success(
                target.code,
                reversed,
                unitLabel(mode, reversed, locale),
                result.snapshot.balance,
                unitLabel(mode, result.snapshot.balance, locale),
              ),
      });
      emitTerminalFeedback(terminalId, result.status === "duplicate" ? "info" : "success");
      void refreshDayStats();
    } catch {
      setFlash({ tone: "error", text: m.undo.network });
      emitTerminalFeedback(terminalId, "error");
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }

  function toggleScannerMode() {
    const next = !scannerMode;
    setUsbScannerMode(terminalId, next);
    scannerBufferRef.current = "";
    if (next) inputRef.current?.focus();
  }

  function toggleFeedback(pref: keyof TerminalFeedbackPrefs) {
    setFeedbackPref(terminalId, pref, !feedbackPrefs[pref]);
  }

  function resetClient() {
    setClient(null);
    setCodeInput("");
    setCodeMatches([]);
    setFlash(null);
    setCameraError(null);
  }

  /* ---------------- Derived ---------------- */

  const featured = client?.summary.featured ?? null;
  const ready = client?.summary.ready ?? false;
  const remaining = client?.summary.remaining ?? 0;
  const progressTarget = featured?.cost ?? stampGoal;
  const balance = client?.balance ?? 0;
  const percent = progressTarget > 0 ? Math.min(100, Math.round((Math.min(balance, progressTarget) / progressTarget) * 100)) : 0;
  const happyHourNow = now > 0 && isHappyHourActive(rules, now, timeZone);
  // Preview mirrors the server rules for the selected customer; the server stays authoritative.
  const previewAmount =
    client && now > 0
      ? previewVisitAmount({ program: rules, tier: client.tier, now, timeZone })
      : creditAmount;
  const previewUnit = unitLabel(mode, previewAmount, locale);
  const undoSecondsLeft = lastCredit
    ? Math.max(1, Math.ceil((lastCredit.expiresAt - undoNow) / 1000))
    : 0;

  const sortedRewards = [...rewards].sort((a, b) => a.cost - b.cost || a.title.localeCompare(b.title));

  function onSubmitManual(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void lookup(codeInput, "manual");
  }

  return (
    <div>
      {/* Status chips */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="badge badge-neutral">
          <span className={clsx("h-1.5 w-1.5 rounded-full", online ? "bg-success" : "bg-warning")} aria-hidden />
          {online ? m.status.online : m.status.offline}
        </span>
        <span className="badge badge-neutral">
          {isStamps
            ? m.status.visitStamps(creditAmount, creditUnit)
            : m.status.visitPoints(creditAmount)}
        </span>
        {happyHourNow ? (
          <span className="badge badge-saffron">
            <Clock size={12} aria-hidden />
            {m.status.happyHour}
          </span>
        ) : null}
        {queue.length > 0 ? (
          <span className="badge badge-saffron">
            <CloudOff size={12} aria-hidden />
            {m.status.queued(queue.length)}
          </span>
        ) : null}
      </div>

      {/* Day counter */}
      <section
        className="card mb-5 grid grid-cols-2"
        aria-label={m.day.aria}
        data-testid="terminal-day-stats"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-accent"
            aria-hidden
          >
            <CalendarCheck size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] leading-tight font-semibold text-muted">{m.day.visits}</p>
            <p
              className="font-display text-2xl leading-tight font-semibold text-ink"
              data-testid="terminal-day-visits"
            >
              {dayStats.visits}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 border-s border-line px-4 py-3.5 sm:px-5">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-saffron-soft text-saffron-strong"
            aria-hidden
          >
            <Gift size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] leading-tight font-semibold text-muted">{m.day.rewards}</p>
            <p
              className="font-display text-2xl leading-tight font-semibold text-ink"
              data-testid="terminal-day-rewards"
            >
              {dayStats.rewards}
            </p>
          </div>
        </div>
      </section>

      {flash ? (
        <div className="mb-5" data-testid="terminal-flash">
          <Alert tone={flash.tone}>{flash.text}</Alert>
        </div>
      ) : null}

      {lastCredit ? (
        <div
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-card"
          data-testid="terminal-undo-bar"
        >
          <p className="text-[13px] font-medium text-muted">
            {m.undo.lastStamp(lastCredit.code)}
          </p>
          <button
            type="button"
            onClick={() => void undoLast()}
            disabled={busy !== null}
            className="btn btn-secondary btn-sm shrink-0"
            data-testid="terminal-undo"
          >
            {busy === "undo" ? <Spinner size={14} /> : <Undo2 size={14} aria-hidden />}
            {busy === "undo" ? m.undo.pending : m.undo.button(undoSecondsLeft)}
          </button>
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        {/* ---------------- Scanner card ---------------- */}
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <p className="eyebrow">{m.scanner.eyebrow}</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-semibold text-ink">{m.scanner.title}</h2>
            <p className="mt-1.5 text-sm leading-6 text-muted">{m.scanner.body}</p>

            {/* Camera viewport */}
            <div className="relative mt-5 aspect-[4/3] overflow-hidden rounded-3xl bg-black">
              {camera === "on" || camera === "starting" ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                    aria-label={m.scanner.videoAria}
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
                    <div className="relative h-[62%] w-[62%] max-w-[260px] rounded-3xl border-2 border-white/85 shadow-[0_0_0_999px_rgba(28,27,24,0.45)]">
                      <span className="absolute -top-1 -left-1 h-6 w-6 rounded-tl-2xl border-t-4 border-l-4 border-saffron" />
                      <span className="absolute -top-1 -right-1 h-6 w-6 rounded-tr-2xl border-t-4 border-r-4 border-saffron" />
                      <span className="absolute -bottom-1 -left-1 h-6 w-6 rounded-bl-2xl border-b-4 border-l-4 border-saffron" />
                      <span className="absolute -right-1 -bottom-1 h-6 w-6 rounded-br-2xl border-r-4 border-b-4 border-saffron" />
                      {camera === "on" ? (
                        <span className="animate-scanline absolute inset-x-6 top-4 h-0.5 rounded-full bg-saffron shadow-[0_0_12px_rgba(232,163,61,0.9)]" />
                      ) : null}
                    </div>
                  </div>
                  {camera === "starting" ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/80 text-white">
                      <Spinner size={22} />
                      <p className="text-sm font-medium">{m.scanner.starting}</p>
                    </div>
                  ) : (
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-[12px] font-medium whitespace-nowrap text-white backdrop-blur">
                      {m.scanner.placeQr}
                    </span>
                  )}
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-white">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                    {camera === "error" ? (
                      <CameraOff size={24} className="text-saffron" aria-hidden />
                    ) : (
                      <QrCode size={24} className="text-saffron" aria-hidden />
                    )}
                  </span>
                  <p className="text-sm font-semibold">
                    {camera === "error" ? m.scanner.unavailable : m.scanner.ready}
                  </p>
                  <p className="max-w-xs text-[12px] leading-5 text-white/70">
                    {camera === "error" && cameraError ? cameraError : m.scanner.cameraHint}
                  </p>
                </div>
              )}
            </div>

            {camera === "on" || camera === "starting" ? (
              <button type="button" onClick={stopCamera} className="btn btn-secondary mt-3 w-full">
                <CameraOff size={16} aria-hidden />
                {m.scanner.stopCamera}
              </button>
            ) : (
              <button type="button" onClick={() => void startCamera()} className="btn btn-primary mt-3 w-full">
                <Camera size={16} aria-hidden />
                {camera === "error" ? m.scanner.retryCamera : m.scanner.startCamera}
              </button>
            )}

            <div className="my-5 flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
              <span className="h-px flex-1 bg-line" aria-hidden />
              {m.scanner.divider}
              <span className="h-px flex-1 bg-line" aria-hidden />
            </div>

            <form onSubmit={onSubmitManual} className="space-y-2" noValidate>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="label mb-0" htmlFor="terminal-code">
                  {m.scanner.codeLabel}
                </label>
                <button
                  type="button"
                  role="switch"
                  aria-checked={scannerMode}
                  onClick={toggleScannerMode}
                  data-testid="scanner-mode-toggle"
                  className={clsx(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                    scannerMode
                      ? "border-accent/30 bg-mint-mist text-accent-strong"
                      : "border-line bg-surface text-muted hover:text-ink",
                  )}
                >
                  <ScanBarcode size={13} aria-hidden />
                  {m.scanner.usbToggle}
                  <span
                    className={clsx(
                      "h-1.5 w-1.5 rounded-full",
                      scannerMode ? "bg-success" : "bg-line",
                    )}
                    aria-hidden
                  />
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  id="terminal-code"
                  name="code"
                  value={codeInput}
                  onChange={(e) => {
                    scannerBufferRef.current = "";
                    setCodeMatches([]);
                    setCodeInput(e.target.value.toUpperCase());
                  }}
                  placeholder="C-7K2M9Q"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  inputMode="text"
                  maxLength={12}
                  className="input mono flex-1 text-[17px] font-semibold tracking-[0.12em] uppercase"
                />
                <button type="submit" disabled={busy !== null} className="btn btn-primary shrink-0 px-5">
                  {busy === "lookup" ? <Spinner size={17} /> : <Search size={17} aria-hidden />}
                  {m.scanner.search}
                </button>
              </div>
              <p className="hint">{m.scanner.hint}</p>
              {codeMatches.length > 0 ? (
                <div
                  className="rounded-2xl border border-line bg-ivory p-2"
                  data-testid="short-code-matches"
                >
                  <p className="px-2 pt-1 pb-1.5 text-[11px] font-semibold text-muted">
                    {m.lookup.matchesTitle}
                  </p>
                  <ul className="space-y-1">
                    {codeMatches.map((match) => (
                      <li key={match.code}>
                        <button
                          type="button"
                          onClick={() => void lookup(match.code, "manual")}
                          disabled={busy !== null}
                          data-testid={`short-code-match-${match.code}`}
                          className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-start transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          <span className="mono text-[14px] font-semibold tracking-[0.08em] text-ink">
                            {match.code}
                          </span>
                          <span className="text-[12px] text-muted">
                            {match.balance} {unitLabel(mode, match.balance, locale)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {scannerMode ? (
                <p
                  className="text-[13px] leading-5 font-medium text-accent-strong"
                  data-testid="scanner-mode-hint"
                >
                  {m.scanner.usbReady}
                </p>
              ) : null}
            </form>

            <div
              className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-line bg-ivory/70 px-3 py-2.5"
              data-testid="terminal-feedback"
            >
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-ink">{m.feedback.title}</p>
                <p className="text-[11px] leading-4 text-muted">{m.feedback.hint}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={feedbackPrefs.sound}
                  onClick={() => toggleFeedback("sound")}
                  data-testid="feedback-sound-toggle"
                  className={clsx(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                    feedbackPrefs.sound
                      ? "border-accent/30 bg-mint-mist text-accent-strong"
                      : "border-line bg-surface text-muted hover:text-ink",
                  )}
                >
                  {feedbackPrefs.sound ? (
                    <Volume2 size={13} aria-hidden />
                  ) : (
                    <VolumeX size={13} aria-hidden />
                  )}
                  {m.feedback.sound}
                  <span
                    className={clsx(
                      "h-1.5 w-1.5 rounded-full",
                      feedbackPrefs.sound ? "bg-success" : "bg-line",
                    )}
                    aria-hidden
                  />
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={feedbackPrefs.haptic}
                  onClick={() => toggleFeedback("haptic")}
                  data-testid="feedback-haptic-toggle"
                  className={clsx(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                    feedbackPrefs.haptic
                      ? "border-accent/30 bg-mint-mist text-accent-strong"
                      : "border-line bg-surface text-muted hover:text-ink",
                  )}
                >
                  {feedbackPrefs.haptic ? (
                    <Vibrate size={13} aria-hidden />
                  ) : (
                    <VibrateOff size={13} aria-hidden />
                  )}
                  {m.feedback.haptic}
                  <span
                    className={clsx(
                      "h-1.5 w-1.5 rounded-full",
                      feedbackPrefs.haptic ? "bg-success" : "bg-line",
                    )}
                    aria-hidden
                  />
                </button>
              </div>
            </div>
          </section>

          {/* Offline queue */}
          {queue.length > 0 ? (
            <section className="card border-saffron/40 bg-saffron-soft/50 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <WifiOff size={16} className="text-warning" aria-hidden />
                    {m.queue.title(queue.length)}
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-muted">
                    {m.queue.body(queue.length)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void syncQueue()}
                  disabled={syncing || !online}
                  className="btn btn-secondary btn-sm shrink-0"
                >
                  {syncing ? <Spinner size={15} /> : <RefreshCw size={14} aria-hidden />}
                  {syncing ? m.queue.syncing : online ? m.queue.sync : m.queue.offline}
                </button>
              </div>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {queue.map((op) => (
                  <li
                    key={op.reference}
                    className="mono rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-ink ring-1 ring-line"
                  >
                    {op.code}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        {/* ---------------- Client panel ---------------- */}
        {client ? (
          <section className="card animate-fade-up overflow-hidden">
            <div
              className="card-pattern relative px-5 py-5 text-white sm:px-6"
              style={{ background: `linear-gradient(135deg, ${color}, #1C1B18)` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-white/70 uppercase">{merchantName}</p>
                  <p data-testid="terminal-code" className="mono mt-1 text-[28px] leading-none font-semibold tracking-[0.14em]">{client.code}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  {ready ? (
                    <span className="badge badge-saffron animate-pop">
                      <Sparkles size={12} aria-hidden />
                      {m.client.rewardReady}
                    </span>
                  ) : (
                    <span className="badge bg-white/15 text-white ring-1 ring-white/20">
                      {m.client.visits(client.visitsCount)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white">
                    <Medal size={12} aria-hidden />
                    {t.common.tiers[client.tier]}
                  </span>
                </div>
              </div>
              <div className="mt-5 flex items-end justify-between gap-3">
                <p data-testid="terminal-balance" className="font-display text-[3.1rem] leading-none font-semibold tracking-tight">
                  <span key={balance} className="inline-block animate-pop">
                    {balance}
                  </span>
                  <span className="ms-2 font-sans text-sm font-medium text-white/80">
                    {unitLabel(mode, balance, locale)}
                  </span>
                </p>
                <p className="pb-1 text-end text-[12px] leading-5 text-white/75">
                  {client.lastVisitAt
                    ? m.client.lastVisit(
                        formatRelative(client.lastVisitAt, undefined, undefined, locale),
                      )
                    : m.client.firstVisit}
                </p>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              {/* Progress */}
              <div className="rounded-2xl bg-ivory p-4 ring-1 ring-line">
                {isStamps ? (
                  <div className="mb-4">
                    <StampGrid
                      goal={stampGoal}
                      filled={Math.min(balance, stampGoal)}
                      tone="on-light"
                      animate
                      locale={locale}
                    />
                    {balance > stampGoal ? (
                      <p className="mt-2 text-[12px] text-muted">
                        {m.client.overflow(
                          balance - stampGoal,
                          unitLabel("stamps", balance - stampGoal, locale),
                        )}
                      </p>
                    ) : null}
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  {featured ? (
                    ready ? (
                      <p className="font-semibold text-success">
                        {m.client.available(
                          featured.title,
                          featured.cost,
                          unitLabel(mode, featured.cost, locale),
                        )}
                      </p>
                    ) : (
                      <p className="font-medium text-ink">
                        {m.client.remainingBefore}
                        <span className="font-semibold">{remaining}</span>
                        {m.client.remainingAfter(unitLabel(mode, remaining, locale), featured.title)}
                      </p>
                    )
                  ) : (
                    <p className="text-muted">{m.client.noRewards}</p>
                  )}
                  {featured ? (
                    <span className="mono shrink-0 text-[12px] text-muted">
                      {Math.min(balance, featured.cost)} / {featured.cost}
                    </span>
                  ) : null}
                </div>
                {featured ? (
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" aria-hidden>
                    <div
                      className={clsx("h-full rounded-full transition-[width] duration-500", ready ? "bg-saffron" : "bg-mint")}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                ) : null}
                <p className="mt-2.5 text-[12px] leading-5 text-muted">
                  {client.nextTier
                    ? t.card.page.how.tierProgress(
                        t.common.tiers[client.tier],
                        t.common.tiers[client.nextTier.tier],
                        client.nextTier.remaining,
                      )
                    : t.card.page.how.tierTop(t.common.tiers[client.tier])}
                </p>
              </div>

              {/* Rewards to redeem */}
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Gift size={16} className="text-saffron-strong" aria-hidden />
                  {m.client.redeemTitle}
                </h3>
                {sortedRewards.length === 0 ? (
                  <p className="mt-2 text-[13px] leading-5 text-muted">
                    {m.client.redeemEmpty}
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {sortedRewards.map((reward) => {
                      const affordable = balance >= reward.cost;
                      const missing = reward.cost - balance;
                      return (
                        <li
                          key={reward.id}
                          className={clsx(
                            "flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5",
                            affordable ? "border-accent/25 bg-mint-mist" : "border-line bg-surface",
                          )}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">{reward.title}</p>
                            <p className="mt-0.5 text-[12px] text-muted">
                              {reward.cost} {unitLabel(mode, reward.cost, locale)}
                              {affordable
                                ? m.client.rewardAvailable
                                : m.client.rewardMissing(missing, unitLabel(mode, missing, locale))}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void redeem(reward)}
                            disabled={!affordable || busy !== null}
                            className={clsx("btn btn-sm shrink-0", affordable ? "btn-saffron" : "btn-secondary")}
                          >
                            {busy === "redeem" ? <Spinner size={14} /> : affordable ? <Check size={15} aria-hidden /> : null}
                            {m.client.redeemButton}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Credit action */}
              <div className="border-t border-line pt-5">
                <button
                  type="button"
                  onClick={() => void credit()}
                  disabled={busy !== null}
                  className="btn btn-primary btn-lg w-full text-[16px]"
                >
                  {busy === "credit" ? <Spinner size={19} /> : <Plus size={20} strokeWidth={2.5} aria-hidden />}
                  {busy === "credit"
                    ? m.client.creditPending
                    : isStamps
                      ? m.client.creditStamps(previewAmount, previewUnit)
                      : m.client.creditPoints(previewAmount)}
                </button>
                <p className="mt-2 text-center text-[12px] leading-5 text-muted">
                  {online ? m.client.creditNoteOnline : m.client.creditNoteOffline}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                <p className="text-[12px] text-muted">
                  {m.client.joined(
                    new Intl.DateTimeFormat(intlLocale(locale), {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(client.createdAt)),
                  )}
                </p>
                <button type="button" onClick={resetClient} className="btn btn-ghost btn-sm">
                  <Search size={14} aria-hidden />
                  {m.client.newCard}
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section className="card flex flex-col items-center justify-center px-6 py-12 text-center sm:py-16">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-mint-soft text-accent">
              <QrCode size={28} aria-hidden />
            </span>
            <h2 className="mt-5 font-display text-2xl leading-tight font-semibold text-ink">
              {m.empty.title}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted">{m.empty.body}</p>
            <ol className="mt-7 grid w-full max-w-md gap-2.5 text-start">
              {[
                m.empty.step1,
                m.empty.step2,
                isStamps
                  ? m.empty.step3Stamps(creditAmount, creditUnit)
                  : m.empty.step3Points(creditAmount),
                m.empty.step4,
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-3 rounded-2xl bg-ivory px-4 py-3 ring-1 ring-line">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint text-[12px] font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="text-[13px] leading-5 text-ink">{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-[12px] text-muted">{m.empty.offlineNote}</p>
          </section>
        )}
      </div>
    </div>
  );
}
