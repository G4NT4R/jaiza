"use client";

import { Check, ShieldCheck, Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";

export function ClaimPanel({ token, deviceName }: { token: string; deviceName: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function claim() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/cashier/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ token }),
      });
      let payload: { ok?: boolean; message?: string } = {};
      try {
        payload = (await response.json()) as { ok?: boolean; message?: string };
      } catch {
        payload = {};
      }
      if (!response.ok || payload.ok !== true) {
        setError(payload.message ?? "Ce lien n'est plus valable. Demandez un nouveau lien au responsable.");
        setBusy(false);
        return;
      }
      // Open the device workspace; the claim response set the httpOnly cookie.
      router.replace("/cashier");
      router.refresh();
    } catch {
      setError("Connexion impossible. Vérifiez le réseau puis réessayez.");
      setBusy(false);
    }
  }

  return (
    <div>
      {error ? (
        <div className="mb-4">
          <Alert tone="error">{error}</Alert>
        </div>
      ) : null}

      <button type="button" onClick={() => void claim()} disabled={busy} className="btn btn-primary btn-lg w-full">
        {busy ? <Spinner size={19} /> : <Smartphone size={19} aria-hidden />}
        {busy ? "Activation…" : `Activer « ${deviceName} »`}
      </button>

      <ul className="mt-4 space-y-2 text-[12px] leading-5 text-muted">
        <li className="flex gap-2">
          <ShieldCheck size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          Cet appareil gardera l&apos;accès au scanner jusqu&apos;à ce que le responsable le révoque.
        </li>
        <li className="flex gap-2">
          <Check size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          Aucun mot de passe n&apos;est nécessaire : ce lien à usage unique fait office d&apos;invitation.
        </li>
      </ul>
    </div>
  );
}
