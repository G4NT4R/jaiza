"use client";

import { cancelSubscriptionAction } from "@/actions/subscription";
import { SubmitButton } from "@/components/submit-button";
import { useI18n } from "@/lib/i18n/provider";

/** Cancellation must be confirmed before the server action runs (client-side). */
export function CancelSubscriptionForm() {
  const { t } = useI18n();
  const copy = t.merchantSubscription.cancel;

  return (
    <form
      action={cancelSubscriptionAction}
      className="shrink-0"
      onSubmit={(event) => {
        if (!window.confirm(copy.confirm)) {
          event.preventDefault();
        }
      }}
    >
      <SubmitButton
        variant="ghost"
        size="sm"
        pendingText={copy.pending}
        className="text-muted hover:text-danger"
      >
        {copy.action}
      </SubmitButton>
    </form>
  );
}
