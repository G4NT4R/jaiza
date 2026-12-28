"use client";

import { BellRing, Mail, MessageCircle, Smartphone } from "lucide-react";
import { useActionState } from "react";
import {
  reactivateCardAction,
  saveCardNotificationPrefsAction,
  unsubscribeCardAction,
} from "@/actions/card-notifications";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState } from "@/lib/action-state";
import type { NotificationPrefs } from "@/lib/automation-rules";
import { useI18n } from "@/lib/i18n/provider";

export function CardNotificationPrefs({
  token,
  prefs,
}: {
  token: string;
  prefs: NotificationPrefs;
}) {
  const { t } = useI18n();
  const copy = t.card.page.notifications;
  const [state, formAction] = useActionState(saveCardNotificationPrefsAction, emptyFormState);
  const channels = [
    { name: "web", label: copy.web, icon: Smartphone, checked: prefs.web },
    { name: "email", label: copy.email, icon: Mail, checked: prefs.email },
    { name: "whatsapp", label: copy.whatsapp, icon: MessageCircle, checked: prefs.whatsapp },
  ] as const;

  return (
    <section className="card p-5 sm:p-6" data-testid="card-notifications">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
            {copy.title}
          </h2>
        </div>
        <BellRing size={20} className="shrink-0 text-saffron-strong" aria-hidden />
      </div>

      {prefs.unsubscribedAt !== null ? (
        <div className="mt-4">
          <p className="text-sm font-semibold text-ink">{copy.unsubscribedTitle}</p>
          <p className="mt-1 text-[13px] leading-6 text-muted">{copy.unsubscribedBody}</p>
          <form action={reactivateCardAction} className="mt-4">
            <input type="hidden" name="token" value={token} />
            <SubmitButton variant="secondary" size="sm" icon={<BellRing size={14} aria-hidden />}>
              {copy.reactivate}
            </SubmitButton>
          </form>
        </div>
      ) : (
        <>
          <p className="mt-3 text-[13px] leading-6 text-muted">{copy.body}</p>
          <form action={formAction} className="mt-4 space-y-3">
            <input type="hidden" name="token" value={token} />
            {state.error ? <Alert tone="error">{state.error}</Alert> : null}
            {state.ok ? <Alert tone="success">{copy.saved}</Alert> : null}
            <fieldset className="space-y-2">
              <legend className="sr-only">{copy.title}</legend>
              {channels.map((channel) => {
                const Icon = channel.icon;
                return (
                  <label
                    key={channel.name}
                    className="flex cursor-pointer items-center gap-3 rounded-2xl bg-ivory px-3.5 py-3 text-[13px] font-medium text-ink ring-1 ring-line"
                  >
                    <input
                      type="checkbox"
                      name={channel.name}
                      defaultChecked={channel.checked}
                      className="checkbox"
                    />
                    <Icon size={15} className="text-muted" aria-hidden />
                    <span>{channel.label}</span>
                  </label>
                );
              })}
            </fieldset>
            <SubmitButton variant="secondary" size="sm" pendingText={copy.saving}>
              {copy.save}
            </SubmitButton>
          </form>
          <form
            action={unsubscribeCardAction}
            className="mt-3 border-t border-line pt-3"
          >
            <input type="hidden" name="token" value={token} />
            <button
              type="submit"
              className="cursor-pointer text-[12px] font-medium text-muted underline-offset-2 hover:text-danger hover:underline"
            >
              {copy.unsubscribe}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
