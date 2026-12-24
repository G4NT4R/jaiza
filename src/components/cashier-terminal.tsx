"use client";

import jsQR from "jsqr";
import {
  Camera,
  CameraOff,
  Check,
  CloudOff,
  Gift,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Sparkles,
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
import { formatRelative, unitLabel } from "@/lib/format";
import type { ClientSnapshot } from "@/lib/loyalty";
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

type TerminalReward = { id: string; title: string; cost: number };

type TerminalProps = {
  terminalId: string;
  merchantName: string;
  brandColor: string;
  mode: "stamps" | "points";
  creditAmount: number;
  stampGoal: number;
  rewards: TerminalReward[];
};

type Flash = { tone: "success" | "error" | "info" | "warning"; text: string };
type CameraState = "off" | "starting" | "on" | "error";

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
}: TerminalProps) {
  const color = normalizeHex(brandColor);
  const isStamps = mode === "stamps";
  const creditUnit = isStamps
    ? creditAmount > 1
      ? "tampons"
      : "tampon"
    : "points";

  const [codeInput, setCodeInput] = useState("");
  const [client, setClientState] = useState<ClientSnapshot | null>(null);
  const [busy, setBusy] = useState<"lookup" | "credit" | "redeem" | null>(null);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [camera, setCamera] = useState<CameraState>("off");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  // Online status and the offline queue are external stores (navigator + localStorage).
  const online = useSyncExternalStore(subscribeOnline, getOnlineStatus, getServerOnlineStatus);
  const subscribeQueue = useCallback(
    (onChange: () => void) => subscribeOfflineQueue(terminalId, onChange),
    [terminalId],
  );
  const queueSnapshot = useCallback(() => getOfflineQueue(terminalId), [terminalId]);
  const queue = useSyncExternalStore(subscribeQueue, queueSnapshot, getServerOfflineQueue);

  const clientRef = useRef<ClientSnapshot | null>(null);
  const syncingRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const decodedRef = useRef(false);
  const invalidNoticeRef = useRef(0);
  const busyRef = useRef(false);

  const setClient = useCallback((next: ClientSnapshot | null) => {
    clientRef.current = next;
    setClientState(next);
  }, []);

  /* ---------------- Camera lifecycle ---------------- */

  const stopCamera = useCallback(() => {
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
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  /* ---------------- Lookup ---------------- */

  const lookup = useCallback(
    async (rawCode: string, source: "manual" | "scan" = "manual") => {
      if (busyRef.current) return;
      const code = normalizeManual(rawCode);
      if (code.length < 4) {
        setFlash({ tone: "error", text: "Saisissez le code inscrit sur la carte (ex. C-7K2M9Q)." });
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
          setFlash({
            tone: "error",
            text:
              response.status === 401
                ? "Votre session a expiré. Reconnectez-vous pour continuer."
                : apiErrorText(json, "Impossible de rechercher cette carte."),
          });
          return;
        }
        const found = json.client as ClientSnapshot;
        setClient(found);
        setCodeInput(found.code);
        setFlash(
          source === "scan"
            ? { tone: "success", text: `Carte ${found.code} scannée.` }
            : null,
        );
      } catch {
        setClient(null);
        setFlash({
          tone: "error",
          text: "Connexion requise pour rechercher une carte. Vérifiez le réseau puis réessayez.",
        });
      } finally {
        busyRef.current = false;
        setBusy(null);
      }
    },
    [setClient],
  );

  /* ---------------- Camera scanning ---------------- */

  const lookupRef = useRef(lookup);
  useEffect(() => {
    lookupRef.current = lookup;
  }, [lookup]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setFlash(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCamera("error");
      setCameraError(
        "Ce navigateur ne donne pas accès à la caméra (il faut HTTPS ou localhost). Saisissez le code à la main.",
      );
      return;
    }
    setCamera("starting");
    decodedRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCamera("on");

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });

      const tick = () => {
        if (decodedRef.current) return;
        const video = videoRef.current;
        if (!video || !ctx) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }
        if (video.readyState < 2 || video.videoWidth === 0) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }
        const scale = Math.min(1, 640 / video.videoWidth);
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
              text: "Ce QR code n'est pas une carte Jaiza. Demandez au client d'ouvrir sa carte.",
            });
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch (error) {
      const name = (error as { name?: string })?.name ?? "";
      setCamera("error");
      setCameraError(
        name === "NotAllowedError" || name === "SecurityError"
          ? "L'accès à la caméra a été refusé. Autorisez-le dans les réglages du navigateur, ou saisissez le code à la main."
          : name === "NotFoundError" || name === "OverconstrainedError"
            ? "Aucune caméra détectée sur cet appareil. Saisissez le code à la main."
            : "Impossible d'ouvrir la caméra. Saisissez le code à la main.",
      );
    }
  }, [stopCamera]);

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
          setFlash({ tone: "error", text: "Session expirée : impossible de synchroniser. Reconnectez-vous." });
        } else {
          setFlash({ tone: "error", text: apiErrorText(json, "La synchronisation a échoué. Nouvel essai au prochain retour du réseau.") });
        }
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
          text: `${synced} opération${synced > 1 ? "s" : ""} synchronisée${synced > 1 ? "s" : ""}. ${rejected.length} refusée${rejected.length > 1 ? "s" : ""} : ${rejected[0]?.message ?? "carte introuvable"}`,
        });
      } else if (synced > 0) {
        setFlash({
          tone: "success",
          text: `${synced} visite${synced > 1 ? "s" : ""} hors ligne synchronisée${synced > 1 ? "s" : ""}. Les cartes sont à jour.`,
        });
      } else if (rejected.length > 0) {
        setFlash({ tone: "error", text: rejected[0]?.message ?? "Les opérations en attente ont été refusées." });
      }
    } catch {
      setFlash({
        tone: "warning",
        text: "Toujours hors ligne : les visites restent en file d'attente sur cet appareil.",
      });
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [terminalId, setClient]);

  // Replay anything left from a previous offline session, and resync as soon as the network returns.
  const syncRef = useRef(syncQueue);
  useEffect(() => {
    syncRef.current = syncQueue;
  }, [syncQueue]);

  useEffect(() => {
    if (online) void syncRef.current();
  }, [online]);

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
              ? "Votre session a expiré. Reconnectez-vous pour continuer."
              : apiErrorText(json, "La visite n'a pas pu être enregistrée."),
        });
        return;
      }
      const result = json.result as { status: string; snapshot: ClientSnapshot; amount: number };
      setClient(result.snapshot);
      const balance = result.snapshot.balance;
      const unit = unitLabel(mode, result.amount);
      setFlash({
        tone: result.status === "duplicate" ? "info" : "success",
        text:
          result.status === "duplicate"
            ? `Cette visite avait déjà été comptée pour ${current.code}. Rien n'a été ajouté deux fois.`
            : `+${result.amount} ${unit} pour ${current.code} · nouveau solde : ${balance} ${unitLabel(mode, balance)}.`,
      });
    } catch {
      // Network unreachable: queue the credit locally. The reference makes the replay idempotent.
      appendOfflineOp(terminalId, { reference, code: current.code, createdAt: Date.now() });
      setFlash({
        tone: "warning",
        text: `Hors ligne : la visite de ${current.code} est mise en file d'attente. Elle sera synchronisée automatiquement, sans double comptage.`,
      });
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
        text: "La remise d'une récompense a besoin du réseau pour vérifier le solde. Réessayez dès le retour de la connexion.",
      });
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
              ? "Votre session a expiré. Reconnectez-vous pour continuer."
              : apiErrorText(json, "La récompense n'a pas pu être remise."),
        });
        return;
      }
      const result = json.result as { snapshot: ClientSnapshot };
      setClient(result.snapshot);
      setFlash({
        tone: "success",
        text: `« ${reward.title} » remise à ${current.code} (−${reward.cost} ${unitLabel(mode, reward.cost)}). Nouveau solde : ${result.snapshot.balance}.`,
      });
    } catch {
      setFlash({
        tone: "error",
        text: "Connexion perdue pendant la remise. Vérifiez le solde du client avant de recommencer.",
      });
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }

  function resetClient() {
    setClient(null);
    setCodeInput("");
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
          {online ? "En ligne" : "Hors ligne"}
        </span>
        <span className="badge badge-neutral">
          {isStamps ? `1 visite = +${creditAmount} ${creditUnit}` : `1 visite = +${creditAmount} points`}
        </span>
        {queue.length > 0 ? (
          <span className="badge badge-saffron">
            <CloudOff size={12} aria-hidden />
            {queue.length} en attente de synchronisation
          </span>
        ) : null}
      </div>

      {flash ? (
        <div className="mb-5" data-testid="terminal-flash">
          <Alert tone={flash.tone}>{flash.text}</Alert>
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        {/* ---------------- Scanner card ---------------- */}
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <p className="eyebrow">Comptoir</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-semibold text-ink">Scanner ou saisir un code</h2>
            <p className="mt-1.5 text-sm leading-6 text-muted">
              Visez le QR affiché sur la carte du client, ou tapez le code inscrit en dessous.
            </p>

            {/* Camera viewport */}
            <div className="relative mt-5 aspect-[4/3] overflow-hidden rounded-3xl bg-black">
              {camera === "on" || camera === "starting" ? (
                <>
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                    aria-label="Aperçu de la caméra pour scanner le QR code"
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
                      <p className="text-sm font-medium">Ouverture de la caméra…</p>
                    </div>
                  ) : (
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-[12px] font-medium whitespace-nowrap text-white backdrop-blur">
                      Placez le QR dans le cadre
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
                    {camera === "error" ? "Caméra indisponible" : "Prêt à scanner"}
                  </p>
                  <p className="max-w-xs text-[12px] leading-5 text-white/70">
                    {camera === "error" && cameraError
                      ? cameraError
                      : "Autorisez la caméra pour lire le QR de la carte, ou utilisez le code ci-dessous."}
                  </p>
                </div>
              )}
            </div>

            {camera === "on" || camera === "starting" ? (
              <button type="button" onClick={stopCamera} className="btn btn-secondary mt-3 w-full">
                <CameraOff size={16} aria-hidden />
                Arrêter la caméra
              </button>
            ) : (
              <button type="button" onClick={() => void startCamera()} className="btn btn-primary mt-3 w-full">
                <Camera size={16} aria-hidden />
                {camera === "error" ? "Réessayer avec la caméra" : "Activer la caméra"}
              </button>
            )}

            <div className="my-5 flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
              <span className="h-px flex-1 bg-line" aria-hidden />
              ou saisir le code
              <span className="h-px flex-1 bg-line" aria-hidden />
            </div>

            <form onSubmit={onSubmitManual} className="space-y-2" noValidate>
              <label className="label" htmlFor="terminal-code">
                Code client
              </label>
              <div className="flex gap-2">
                <input
                  id="terminal-code"
                  name="code"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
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
                  Rechercher
                </button>
              </div>
              <p className="hint">Le code figure sous le QR de la carte (ex. C-7K2M9Q). Entrée pour rechercher.</p>
            </form>
          </section>

          {/* Offline queue */}
          {queue.length > 0 ? (
            <section className="card border-saffron/40 bg-saffron-soft/50 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <WifiOff size={16} className="text-warning" aria-hidden />
                    {queue.length} visite{queue.length > 1 ? "s" : ""} en attente
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-muted">
                    Enregistrée{queue.length > 1 ? "s" : ""} hors ligne sur cet appareil. La synchronisation
                    est sans risque : chaque opération porte une référence unique.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void syncQueue()}
                  disabled={syncing || !online}
                  className="btn btn-secondary btn-sm shrink-0"
                >
                  {syncing ? <Spinner size={15} /> : <RefreshCw size={14} aria-hidden />}
                  {syncing ? "Synchronisation…" : online ? "Synchroniser" : "Hors ligne"}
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
                {ready ? (
                  <span className="badge badge-saffron animate-pop">
                    <Sparkles size={12} aria-hidden />
                    Récompense prête
                  </span>
                ) : (
                  <span className="badge bg-white/15 text-white ring-1 ring-white/20">
                    {client.visitsCount} visite{client.visitsCount > 1 ? "s" : ""}
                  </span>
                )}
              </div>
              <div className="mt-5 flex items-end justify-between gap-3">
                <p data-testid="terminal-balance" className="font-display text-[3.1rem] leading-none font-semibold tracking-tight">
                  <span key={balance} className="inline-block animate-pop">
                    {balance}
                  </span>
                  <span className="ml-2 font-sans text-sm font-medium text-white/80">
                    {unitLabel(mode, balance)}
                  </span>
                </p>
                <p className="pb-1 text-right text-[12px] leading-5 text-white/75">
                  {client.lastVisitAt
                    ? `Dernière visite ${formatRelative(client.lastVisitAt)}`
                    : "Première visite à venir"}
                </p>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              {/* Progress */}
              <div className="rounded-2xl bg-ivory p-4 ring-1 ring-line">
                {isStamps ? (
                  <div className="mb-4">
                    <StampGrid goal={stampGoal} filled={Math.min(balance, stampGoal)} tone="on-light" animate />
                    {balance > stampGoal ? (
                      <p className="mt-2 text-[12px] text-muted">
                        +{balance - stampGoal} {unitLabel("stamps", balance - stampGoal)} au-delà de la carte : la
                        progression continue vers les paliers suivants.
                      </p>
                    ) : null}
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  {featured ? (
                    ready ? (
                      <p className="font-semibold text-success">
                        « {featured.title} » est disponible ({featured.cost} {unitLabel(mode, featured.cost)}).
                      </p>
                    ) : (
                      <p className="font-medium text-ink">
                        Encore <span className="font-semibold">{remaining}</span> {unitLabel(mode, remaining)} avant «{" "}
                        {featured.title} ».
                      </p>
                    )
                  ) : (
                    <p className="text-muted">Aucune récompense active pour le moment.</p>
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
              </div>

              {/* Rewards to redeem */}
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Gift size={16} className="text-saffron-strong" aria-hidden />
                  Remettre une récompense
                </h3>
                {sortedRewards.length === 0 ? (
                  <p className="mt-2 text-[13px] leading-5 text-muted">
                    Ajoutez une récompense depuis « Récompenses » pour pouvoir en remettre.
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
                              {reward.cost} {unitLabel(mode, reward.cost)}
                              {affordable
                                ? " · disponible"
                                : ` · encore ${missing} ${unitLabel(mode, missing)}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void redeem(reward)}
                            disabled={!affordable || busy !== null}
                            className={clsx("btn btn-sm shrink-0", affordable ? "btn-saffron" : "btn-secondary")}
                          >
                            {busy === "redeem" ? <Spinner size={14} /> : affordable ? <Check size={15} aria-hidden /> : null}
                            Remettre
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
                    ? "Enregistrement…"
                    : isStamps
                      ? `Ajouter +${creditAmount} ${creditUnit}`
                      : `Ajouter +${creditAmount} points`}
                </button>
                <p className="mt-2 text-center text-[12px] leading-5 text-muted">
                  {online
                    ? "La visite est enregistrée immédiatement. Utilisez une seule fois par passage."
                    : "Hors ligne : la visite sera mise en file d'attente puis synchronisée automatiquement."}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                <p className="text-[12px] text-muted">
                  Inscrit le{" "}
                  {new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(
                    new Date(client.createdAt),
                  )}
                </p>
                <button type="button" onClick={resetClient} className="btn btn-ghost btn-sm">
                  <Search size={14} aria-hidden />
                  Nouvelle carte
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
              La carte du client, en un geste.
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
              Scannez le QR ou saisissez le code : le solde s&apos;affiche, et vous ajoutez la visite ou
              remettez la récompense dans la foulée.
            </p>
            <ol className="mt-7 grid w-full max-w-md gap-2.5 text-left">
              {[
                "Le client ouvre sa carte sur son téléphone et vous montre son QR.",
                "Vous scannez (ou tapez le code C-XXXXXX) et vérifiez son solde.",
                isStamps
                  ? `Vous ajoutez +${creditAmount} ${creditUnit} pour la visite.`
                  : `Vous ajoutez +${creditAmount} points pour la visite.`,
                "Si une récompense est prête, remettez-la : le solde se met à jour.",
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-3 rounded-2xl bg-ivory px-4 py-3 ring-1 ring-line">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint text-[12px] font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="text-[13px] leading-5 text-ink">{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-[12px] text-muted">
              Sans réseau ? Le tampon est mis en file d&apos;attente sur cet appareil et synchronisé plus tard.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
