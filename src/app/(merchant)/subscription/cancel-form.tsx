"use client";

import { cancelSubscriptionAction } from "@/actions/subscription";
import { SubmitButton } from "@/components/submit-button";

/** Cancellation must be confirmed before the server action runs (client-side). */
export function CancelSubscriptionForm() {
  return (
    <form
      action={cancelSubscriptionAction}
      className="shrink-0"
      onSubmit={(event) => {
        if (
          !window.confirm(
            "Résilier Jaiza Pro ? Vous gardez l'accès jusqu'à la fin de la période déjà réglée, puis le compte repasse sur l'offre gratuite (30 clients).",
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <SubmitButton variant="ghost" size="sm" pendingText="Résiliation…" className="text-muted hover:text-danger">
        Résilier à la fin de la période
      </SubmitButton>
    </form>
  );
}
