"use client";

import { BellRing, Eye, X } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { saveAutomationRuleAction } from "@/actions/automations";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState, fieldError } from "@/lib/action-state";
import {
  audienceKey,
  AUTOMATION_CHANNELS,
  AUTOMATION_TRIGGERS,
  defaultDelayFor,
  delayOptionsFor,
  MESSAGE_MAX,
  MESSAGE_VARIABLES,
  MONTHLY_CAPS,
  renderMessageTemplate,
  type AutomationChannel,
  type AutomationTrigger,
  type MessageVars,
} from "@/lib/automation-rules";
import { formatMinutes } from "@/lib/program-rules";
import { useI18n } from "@/lib/i18n/provider";

export type RuleDraft = {
  id: string;
  name: string;
  trigger: AutomationTrigger;
  delayDays: number;
  channel: AutomationChannel;
  message: string;
  monthlyCap: number;
  quietStartMinute: number;
  quietEndMinute: number;
  active: boolean;
};

function minutesToTime(minute: number): string {
  const h = Math.floor(minute / 60) % 24;
  const m = minute % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function AutomationRuleForm({
  rule,
  counts,
  sampleVars,
  onSaved,
  onCancel,
}: {
  rule: RuleDraft | null;
  counts: Record<string, number>;
  sampleVars: MessageVars;
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const copy = t.merchantAutomations;
  const form = copy.builder;
  const [state, formAction] = useActionState(saveAutomationRuleAction, emptyFormState);

  const [trigger, setTrigger] = useState<AutomationTrigger>(rule?.trigger ?? "inactive");
  const [delayDays, setDelayDays] = useState<number>(
    rule?.delayDays ?? defaultDelayFor(rule?.trigger ?? "inactive"),
  );
  const [channel, setChannel] = useState<AutomationChannel>(rule?.channel ?? "web");
  const [message, setMessage] = useState(rule?.message ?? "");
  const [monthlyCap, setMonthlyCap] = useState(rule?.monthlyCap ?? 2);
  const [quietStart, setQuietStart] = useState(minutesToTime(rule?.quietStartMinute ?? 21 * 60));
  const [quietEnd, setQuietEnd] = useState(minutesToTime(rule?.quietEndMinute ?? 8 * 60));
  const [active, setActive] = useState(rule?.active ?? true);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state.ok) onSaved(state.message ?? "");
  }, [state, onSaved]);

  const delays = delayOptionsFor(trigger);
  const audience = counts[audienceKey(trigger, delayDays, channel)] ?? 0;
  const preview = message.trim().length > 0
    ? renderMessageTemplate(message, sampleVars, copy.variables.fallbackName)
    : "";

  const changeTrigger = (next: AutomationTrigger) => {
    setTrigger(next);
    setDelayDays(defaultDelayFor(next));
  };

  const delayLabel = (days: number): string => {
    if (trigger === "inactive") return copy.delays.inactiveDays(days);
    if (delays.length === 1) return copy.delays.none;
    return days === 0 ? copy.delays.immediate : copy.delays.afterDays(days);
  };

  const insertVariable = (token: string) => {
    const el = messageRef.current;
    const start = el?.selectionStart ?? message.length;
    const end = el?.selectionEnd ?? message.length;
    const next = `${message.slice(0, start)}${token}${message.slice(end)}`.slice(0, MESSAGE_MAX);
    const cursor = Math.min(start + token.length, MESSAGE_MAX);
    setMessage(next);
    window.requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  };

  const variableLabel: Record<(typeof MESSAGE_VARIABLES)[number]["key"], string> = {
    firstName: copy.variables.firstName,
    remaining: copy.variables.remaining,
    reward: copy.variables.reward,
    balance: copy.variables.balance,
    merchant: copy.variables.merchant,
  };

  return (
    <section className="card animate-fade-up border-accent/30 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{form.eyebrow}</p>
          <h2 className="mt-1 font-display text-2xl leading-tight font-semibold text-ink">
            {rule ? form.editTitle : form.newTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink"
          aria-label={form.closeLabel}
        >
          <X size={18} aria-hidden />
        </button>
      </div>

      <form action={formAction} className="mt-5 space-y-5" noValidate data-testid="automation-rule-form">
        {rule ? <input type="hidden" name="id" value={rule.id} /> : null}
        <input type="hidden" name="active" value={active ? "on" : ""} />

        {state.error ? <Alert tone="error">{state.error}</Alert> : null}

        <div>
          <label className="label" htmlFor="automation-name">
            {form.nameLabel}
          </label>
          <input
            id="automation-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={60}
            defaultValue={rule?.name ?? ""}
            placeholder={form.namePlaceholder}
            aria-invalid={fieldError(state, "name") ? true : undefined}
            className={`input ${fieldError(state, "name") ? "input-error" : ""}`}
          />
          {fieldError(state, "name") ? <p className="field-error">{fieldError(state, "name")}</p> : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="automation-trigger">
              {form.triggerLabel}
            </label>
            <select
              id="automation-trigger"
              name="trigger"
              value={trigger}
              onChange={(event) => changeTrigger(event.target.value as AutomationTrigger)}
              className="input"
            >
              {AUTOMATION_TRIGGERS.map((item) => (
                <option key={item} value={item}>
                  {copy.triggers[item].label}
                </option>
              ))}
            </select>
            <p className="hint">{copy.triggers[trigger].description}</p>
            {fieldError(state, "trigger") ? <p className="field-error">{fieldError(state, "trigger")}</p> : null}
          </div>

          <div>
            <label className="label" htmlFor="automation-delay">
              {form.delayLabel}
            </label>
            <select
              id="automation-delay"
              name="delayDays"
              value={delayDays}
              onChange={(event) => setDelayDays(Number(event.target.value))}
              className="input"
            >
              {delays.map((days) => (
                <option key={days} value={days}>
                  {delayLabel(days)}
                </option>
              ))}
            </select>
            {fieldError(state, "delayDays") ? <p className="field-error">{fieldError(state, "delayDays")}</p> : null}
          </div>

          <div>
            <label className="label" htmlFor="automation-channel">
              {form.channelLabel}
            </label>
            <select
              id="automation-channel"
              name="channel"
              value={channel}
              onChange={(event) => setChannel(event.target.value as AutomationChannel)}
              className="input"
            >
              {AUTOMATION_CHANNELS.map((item) => (
                <option key={item} value={item}>
                  {copy.channels[item]}
                </option>
              ))}
            </select>
            {fieldError(state, "channel") ? <p className="field-error">{fieldError(state, "channel")}</p> : null}
          </div>
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label className="label mb-0" htmlFor="automation-message">
              {form.messageLabel}
            </label>
            <span className="mono text-[11px] text-muted">
              {message.length}/{MESSAGE_MAX}
            </span>
          </div>
          <textarea
            ref={messageRef}
            id="automation-message"
            name="message"
            rows={4}
            required
            minLength={5}
            maxLength={MESSAGE_MAX}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={form.messagePlaceholder}
            aria-invalid={fieldError(state, "message") ? true : undefined}
            className={`input resize-y ${fieldError(state, "message") ? "input-error" : ""}`}
          />
          {fieldError(state, "message") ? (
            <p className="field-error">{fieldError(state, "message")}</p>
          ) : (
            <p className="hint">{form.messageHint}</p>
          )}

          <div className="mt-3">
            <p className="text-[12px] font-semibold text-ink">{form.variablesLabel}</p>
            <p className="mt-0.5 text-[12px] text-muted">{form.variablesHint}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {MESSAGE_VARIABLES.map((variable) => (
                <button
                  key={variable.key}
                  type="button"
                  onClick={() => insertVariable(variable.token)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-ivory px-3 py-1.5 text-[12px] text-ink transition hover:border-accent/40 hover:bg-mint-mist"
                >
                  <span className="mono text-[11px] text-accent-strong">{variable.token}</span>
                  <span className="text-muted">{variableLabel[variable.key]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl bg-ivory p-4 ring-1 ring-line">
            <div className="flex items-center gap-2">
              <Eye size={15} className="text-accent" aria-hidden />
              <p className="text-[12px] font-semibold text-ink">{form.previewLabel}</p>
              <span className="text-[12px] text-muted">· {form.previewNote}</span>
            </div>
            <p
              className={`mt-2.5 text-sm leading-6 whitespace-pre-line ${preview ? "text-ink" : "text-muted italic"}`}
              data-testid="automation-message-preview"
            >
              {preview || form.previewEmpty}
            </p>
          </div>

          <div className="rounded-2xl bg-mint-mist p-4 ring-1 ring-accent/10">
            <div className="flex items-center gap-2">
              <BellRing size={15} className="text-accent" aria-hidden />
              <p className="text-[12px] font-semibold text-accent-strong">{form.audienceLabel}</p>
            </div>
            <p className="mt-2 font-display text-xl leading-tight font-semibold text-ink" data-testid="automation-audience-count">
              {form.audienceCount(audience)}
            </p>
            <p className="mt-1 text-[12px] leading-5 text-muted">{form.audienceHint}</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="automation-cap">
              {form.capLabel}
            </label>
            <select
              id="automation-cap"
              name="monthlyCap"
              value={monthlyCap}
              onChange={(event) => setMonthlyCap(Number(event.target.value))}
              className="input"
            >
              {MONTHLY_CAPS.map((cap) => (
                <option key={cap} value={cap}>
                  {form.capOption(cap)}
                </option>
              ))}
            </select>
            {fieldError(state, "monthlyCap") ? <p className="field-error">{fieldError(state, "monthlyCap")}</p> : null}
          </div>

          <div>
            <p className="label">{form.quietLabel}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="sr-only" htmlFor="automation-quiet-start">
                  {form.quietStart}
                </label>
                <input
                  id="automation-quiet-start"
                  name="quietStart"
                  type="time"
                  value={quietStart}
                  onChange={(event) => setQuietStart(event.target.value)}
                  className={`input ${fieldError(state, "quiet") ? "input-error" : ""}`}
                />
              </div>
              <div>
                <label className="sr-only" htmlFor="automation-quiet-end">
                  {form.quietEnd}
                </label>
                <input
                  id="automation-quiet-end"
                  name="quietEnd"
                  type="time"
                  value={quietEnd}
                  onChange={(event) => setQuietEnd(event.target.value)}
                  className={`input ${fieldError(state, "quiet") ? "input-error" : ""}`}
                />
              </div>
            </div>
            {fieldError(state, "quiet") ? (
              <p className="field-error">{fieldError(state, "quiet")}</p>
            ) : (
              <p className="hint">
                {quietStart === quietEnd
                  ? `${copy.rules.quietOff} · ${form.quietHint}`
                  : `${formatMinutes(minutesToTimeToMinute(quietStart))}–${formatMinutes(minutesToTimeToMinute(quietEnd))} · ${form.quietHint}`}
              </p>
            )}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-ivory px-4 py-3 ring-1 ring-line">
          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label={form.activeLabel}
            onClick={() => setActive((value) => !value)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${
              active ? "bg-mint" : "bg-line-strong/40"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                active
                  ? "translate-x-[22px] rtl:-translate-x-[22px]"
                  : "translate-x-0.5 rtl:-translate-x-0.5"
              }`}
            />
          </button>
          <span className="text-sm">
            <span className="font-semibold text-ink">{form.activeLabel}</span>
            <span className="block text-[12px] text-muted">
              {active ? form.activeDescription : form.pausedDescription}
            </span>
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <SubmitButton pendingText={form.saving} icon={<BellRing size={16} aria-hidden />}>
            {rule ? form.saveEdit : form.saveNew}
          </SubmitButton>
          <button type="button" onClick={onCancel} className="btn btn-ghost">
            {form.cancel}
          </button>
        </div>
      </form>
    </section>
  );
}

function minutesToTimeToMinute(value: string): number {
  const [h, m] = value.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return (h % 24) * 60 + m;
}
