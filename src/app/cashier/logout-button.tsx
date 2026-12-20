"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "@/components/submit-button";

export function CashierLogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function logout() {
    if (busy) return;
    if (
      !window.confirm(
        "Se déconnecter de cet appareil ? Il faudra un nouveau lien du responsable pour le réutiliser.",
      )
    ) {
      return;
    }
    setBusy(true);
    setError(false);
    try {
      const response = await fetch("/api/cashier/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!response.ok) throw new Error("logout failed");
      router.replace("/cashier");
      router.refresh();
      setBusy(false);
    } catch {
      setBusy(false);
      setError(true);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void logout()}
        disabled={busy}
        className="btn btn-secondary btn-sm"
      >
        {busy ? <Spinner size={14} /> : <LogOut size={14} aria-hidden />}
        {busy ? "Déconnexion…" : "Se déconnecter"}
      </button>
      {error ? (
        <p className="text-[11px] text-danger" role="alert">
          Échec de la déconnexion. Réessayez.
        </p>
      ) : null}
    </div>
  );
}
