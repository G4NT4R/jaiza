"use client";

import {
  AlertTriangle,
  Check,
  Copy,
  Link2,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import {
  createCashierAction,
  regenerateClaimAction,
  revokeCashierAction,
} from "@/actions/cashiers";
import { FREE_CASHIER_LIMIT } from "@/lib/constants";
import { Spinner } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { clsx } from "clsx";
import { formatDateTime, formatRelative } from "@/lib/format";

export type CashierRow = {
  id: string;
  name: string;
  status: "pending" | "active" | "revoked";
  lastSeenAt: number | null;
  createdAt: number;
  /** Only pending devices with an unexpired claim link have this. */
  claimExpiresAt: number | null;
};

const STATUS_META: Record<CashierRow["status"], { label: string; className: string }> = {
  active: { label: "Actif", className: "badge badge-success" },
  pending: { label: "En attente", className: "badge badge-saffron" },
  revoked: { label: "Révoqué", className: "badge badge-neutral" },
};

export function CashiersManager({
  devices,
  isPro,
  timezone,
  now,
}: {
  devices: CashierRow[];
  isPro: boolean;
  timezone: string;
  /** Server clock (epoch ms), used to show how long claim links stay valid. */
  now: number;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [claimLink, setClaimLink] = useState<{ url: string; deviceName: string } | null>(null);
  const [creating, setCreating] = useState(false);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  const activeCount = devices.filter((d) => d.status !== "revoked").length;
  const atFreeCap = !isPro && activeCount >= FREE_CASHIER_LIMIT;
  const busy = creating || regeneratingId !== null || isPending;

  async function copyText(value: string) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const area = document.createElement("textarea");
        area.value = value;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
        document.body.removeChild(area);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setNotice(null);
    setFieldErrors({});
    setClaimLink(null);
    setCopied(false);
    setCreating(true);
    try {
      const formData = new FormData();
      formData.set("name", name);
      const result = await createCashierAction({}, formData);
      if (result.ok && result.data?.claimUrl) {
        setClaimLink({ url: result.data.claimUrl, deviceName: result.data.deviceName ?? name.trim() });
        setName("");
        setNotice(result.message ?? "Caissier créé.");
        router.refresh();
      } else {
        setFieldErrors(result.fieldErrors ?? {});
        setError(result.error ?? "Le caissier n'a pas pu être créé.");
      }
    } catch {
      setError("Le caissier n'a pas pu être créé. Vérifiez votre connexion et réessayez.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRegenerate(device: CashierRow) {
    if (busy) return;
    setError(null);
    setNotice(null);
    setClaimLink(null);
    setCopied(false);
    setRegeneratingId(device.id);
    try {
      const formData = new FormData();
      formData.set("id", device.id);
      const result = await regenerateClaimAction({}, formData);
      if (result.ok && result.data?.claimUrl) {
        setClaimLink({ url: result.data.claimUrl, deviceName: result.data.deviceName ?? device.name });
        setNotice(result.message ?? "Nouveau lien généré.");
        router.refresh();
      } else {
        setError(result.error ?? "Le lien n'a pas pu être régénéré.");
      }
    } catch {
      setError("Le lien n'a pas pu être régénéré. Vérifiez votre connexion et réessayez.");
    } finally {
      setRegeneratingId(null);
    }
  }

  function handleRevoke(formData: FormData) {
    setError(null);
    setNotice(null);
    startTransition(async () => {
      await revokeCashierAction(formData);
    });
  }

  return (
    <div className="space-y-6">
      {notice && !claimLink ? (
        <Alert tone="success">{notice}</Alert>
      ) : null}
      {error ? <Alert tone="error">{error}</Alert> : null}

      {/* One-time claim link panel */}
      {claimLink ? (
        <section
          className="card animate-fade-up border-saffron/50 bg-saffron-soft/60 p-5 sm:p-6"
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-saffron text-saffron-ink">
                <Link2 size={18} aria-hidden />
              </span>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-warning uppercase">
                  Lien à usage unique
                </p>
                <h2 className="mt-0.5 font-display text-xl leading-tight font-semibold text-ink">
                  Activez « {claimLink.deviceName} » maintenant
                </h2>
                <p className="mt-1 text-[13px] leading-6 text-ink/75">
                  Ouvrez ce lien sur le téléphone ou la tablette du comptoir. Il est valable 15 minutes et
                  ne s&apos;affiche qu&apos;une seule fois — copiez-le tout de suite.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setClaimLink(null)}
              className="btn btn-ghost btn-sm shrink-0"
            >
              Masquer
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-saffron/40 bg-surface p-2 pl-4 sm:flex-row sm:items-center">
            <span className="mono min-w-0 flex-1 truncate text-[13px] text-ink">{claimLink.url}</span>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => void copyText(claimLink.url)}
                className={clsx("btn btn-sm", copied ? "btn-primary" : "btn-secondary")}
              >
                {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
                {copied ? "Copié !" : "Copier le lien"}
              </button>
              <Link href={claimLink.url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                Ouvrir
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
        {/* Create */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-soft text-accent">
              <Plus size={18} aria-hidden />
            </span>
            <div>
              <h2 className="text-lg leading-tight font-semibold text-ink">Ajouter un caissier</h2>
              <p className="text-[13px] text-muted">
                {activeCount} appareil{activeCount > 1 ? "s" : ""} sur {isPro ? "∞" : FREE_CASHIER_LIMIT}
              </p>
            </div>
          </div>
          <p className="mt-3 text-[13px] leading-6 text-muted">
            Un caissier, c&apos;est un téléphone ou une tablette dédié au comptoir. Il ne voit ni les
            statistiques, ni la liste des clients, ni les réglages : juste le scanner.
          </p>

          {atFreeCap ? (
            <div className="mt-4">
              <Alert tone="info">
                <p className="font-semibold">Limite de l&apos;offre gratuite atteinte.</p>
                <p className="mt-0.5">
                  {FREE_CASHIER_LIMIT} appareils actifs au maximum. Révoquez-en un ou{" "}
                  <Link href="/subscription" className="font-semibold underline underline-offset-2">
                    passez à Jaiza Pro
                  </Link>
                  .
                </p>
              </Alert>
            </div>
          ) : (
            <form onSubmit={handleCreate} className="mt-4 space-y-3" noValidate>
              <div>
                <label className="label" htmlFor="cashier-name">
                  Nom de l&apos;appareil
                </label>
                <input
                  id="cashier-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={40}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex. Comptoir 1, Téléphone caisse…"
                  aria-invalid={fieldErrors.name ? true : undefined}
                  className={clsx("input", fieldErrors.name && "input-error")}
                  autoComplete="off"
                />
                {fieldErrors.name ? (
                  <p className="field-error">{fieldErrors.name}</p>
                ) : (
                  <p className="hint">Vous le reconnaîtrez dans l&apos;historique des opérations.</p>
                )}
              </div>
              <button type="submit" disabled={busy} className="btn btn-primary w-full">
                {creating ? <Spinner size={17} /> : <Link2 size={16} aria-hidden />}
                {creating ? "Création…" : "Créer le lien d'accès"}
              </button>
            </form>
          )}
        </section>

        {/* List */}
        <section>
          {devices.length === 0 ? (
            <div className="card px-6 py-12 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-mint-soft text-accent">
                <Smartphone size={26} aria-hidden />
              </span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-ink">Aucun caissier pour l&apos;instant.</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                Créez un premier appareil, ouvrez son lien sur le téléphone du comptoir, et votre équipe
                pourra scanner les cartes sans accéder au reste de Jaiza.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {devices.map((device) => {
                const meta = STATUS_META[device.status];
                const claimActive =
                  device.status === "pending" &&
                  device.claimExpiresAt !== null &&
                  device.claimExpiresAt > now;
                return (
                  <li
                    key={device.id}
                    className={clsx(
                      "card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between",
                      device.status === "revoked" && "bg-ivory/60",
                    )}
                  >
                    <div className="flex min-w-0 items-start gap-3.5">
                      <span
                        className={clsx(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
                          device.status === "active"
                            ? "bg-mint-soft text-accent"
                            : device.status === "pending"
                              ? "bg-saffron-soft text-saffron-strong"
                              : "bg-ivory text-muted ring-1 ring-line",
                        )}
                      >
                        <Smartphone size={19} aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={clsx(
                              "text-[15px] font-semibold",
                              device.status === "revoked" ? "text-muted line-through" : "text-ink",
                            )}
                          >
                            {device.name}
                          </h3>
                          <span className={meta.className}>{meta.label}</span>
                        </div>
                        <p className="mt-1 text-[12px] leading-5 text-muted">
                          {device.status === "active" ? (
                            <>
                              {device.lastSeenAt
                                ? `Dernière activité ${formatRelative(device.lastSeenAt, now, timezone)} · `
                                : "Pas encore utilisé · "}
                              activé le {formatDateTime(device.createdAt, timezone)}
                            </>
                          ) : device.status === "pending" ? (
                            claimActive && device.claimExpiresAt
                              ? `Lien valable jusqu'à ${formatDateTime(device.claimExpiresAt, timezone)}`
                              : "Lien expiré — régénérez-en un nouveau."
                          ) : (
                            `Révoqué · créé le ${formatDateTime(device.createdAt, timezone)}`
                          )}
                        </p>
                      </div>
                    </div>

                    {device.status !== "revoked" ? (
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {device.status === "pending" ? (
                          <button
                            type="button"
                            onClick={() => void handleRegenerate(device)}
                            disabled={busy}
                            className="btn btn-secondary btn-sm"
                          >
                            {regeneratingId === device.id ? (
                              <Spinner size={14} />
                            ) : (
                              <RefreshCw size={14} aria-hidden />
                            )}
                            {claimActive ? "Nouveau lien" : "Régénérer le lien"}
                          </button>
                        ) : null}
                        <form
                          action={handleRevoke}
                          onSubmit={(event) => {
                            if (
                              !window.confirm(
                                `Révoquer « ${device.name} » ? L'appareil perdra l'accès immédiatement et devra recevoir un nouveau lien pour se reconnecter.`,
                              )
                            ) {
                              event.preventDefault();
                            }
                          }}
                        >
                          <input type="hidden" name="id" value={device.id} />
                          <button
                            type="submit"
                            disabled={isPending}
                            className="btn btn-ghost btn-sm text-danger hover:bg-danger-soft"
                          >
                            <Trash2 size={14} aria-hidden />
                            Révoquer
                          </button>
                        </form>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}

          <ul className="mt-5 space-y-2.5 rounded-2xl bg-mint-mist px-4 py-4 text-[12px] leading-5 text-accent-strong ring-1 ring-accent/10">
            <li className="flex gap-2.5">
              <ShieldCheck size={15} className="mt-0.5 shrink-0" aria-hidden />
              <span>
                Un caissier ne peut que <strong>chercher une carte</strong>, <strong>ajouter une visite</strong>{" "}
                et <strong>remettre une récompense</strong>. Il ne voit ni les réglages, ni les statistiques.
              </span>
            </li>
            <li className="flex gap-2.5">
              <UserRound size={15} className="mt-0.5 shrink-0" aria-hidden />
              <span>
                Les opérations qu&apos;il enregistre sont signées « Caissier » dans l&apos;historique du
                client, pour que vous sachiez toujours d&apos;où vient un mouvement.
              </span>
            </li>
            <li className="flex gap-2.5">
              <ShieldAlert size={15} className="mt-0.5 shrink-0" aria-hidden />
              <span>
                En cas de doute (départ, téléphone perdu), révoquez l&apos;appareil : son accès est coupé
                immédiatement, sans toucher aux soldes de vos clients.
              </span>
            </li>
            {atFreeCap ? (
              <li className="flex gap-2.5">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden />
                <span>
                  Offre gratuite : {FREE_CASHIER_LIMIT} appareils actifs. Les appareils révoqués ne comptent
                  pas dans la limite.
                </span>
              </li>
            ) : null}
          </ul>
        </section>
      </div>
    </div>
  );
}
