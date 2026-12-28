"use client";

import {
  BellRing,
  Check,
  Eye,
  Gift,
  MessageCircle,
  Pause,
  Pencil,
  Play,
  Plus,
  Send,
  Trash2,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import {
  deleteAutomationRuleAction,
  runAutomationAction,
  toggleAutomationRuleAction,
  toggleRunRedeemedAction,
} from "@/actions/automations";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState } from "@/lib/action-state";
import type { AutomationsData, AutomationRuleView } from "@/lib/automations";
import { formatDateTime } from "@/lib/format";
import { useI18n } from "@/lib/i18n/provider";
import { formatMinutes } from "@/lib/program-rules";
import { AutomationRuleForm, type RuleDraft } from "./rule-form";

function RuleRunForm({
  ruleId,
  runLabel,
  runningLabel,
}: {
  ruleId: string;
  runLabel: string;
  runningLabel: string;
}) {
  const [state, formAction] = useActionState(runAutomationAction, emptyFormState);
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <form action={formAction}>
        <input type="hidden" name="id" value={ruleId} />
        <SubmitButton variant="secondary" size="sm" pendingText={runningLabel} icon={<Play size={14} aria-hidden />}>
          {runLabel}
        </SubmitButton>
      </form>
      {state.error ? (
        <p role="alert" className="text-[12px] font-medium text-danger">
          {state.error}
        </p>
      ) : state.ok && state.message ? (
        <p role="status" className="text-[12px] font-medium text-accent-strong">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}

export function AutomationsManager({ data, timezone }: { data: AutomationsData; timezone: string }) {
  const { locale, t } = useI18n();
  const copy = t.merchantAutomations;
  const [editing, setEditing] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const editingRule =
    editing && editing !== "new" ? (data.rules.find((rule) => rule.id === editing) ?? null) : null;
  const draft: RuleDraft | null = editingRule
    ? {
        id: editingRule.id,
        name: editingRule.name,
        trigger: editingRule.trigger,
        delayDays: editingRule.delayDays,
        channel: editingRule.channel,
        message: editingRule.message,
        monthlyCap: editingRule.monthlyCap,
        quietStartMinute: editingRule.quietStartMinute,
        quietEndMinute: editingRule.quietEndMinute,
        active: editingRule.active,
      }
    : null;

  const delaySummary = (rule: Pick<AutomationRuleView, "trigger" | "delayDays">) => {
    if (rule.trigger === "inactive") return copy.delays.inactiveDays(rule.delayDays);
    if (rule.trigger === "birthday" || rule.trigger === "top_clients") return copy.delays.none;
    return rule.delayDays === 0 ? copy.delays.immediate : copy.delays.afterDays(rule.delayDays);
  };

  const quietSummary = (rule: AutomationRuleView) =>
    rule.quietStartMinute === rule.quietEndMinute
      ? copy.rules.quietOff
      : copy.rules.quietSummary(
          formatMinutes(rule.quietStartMinute),
          formatMinutes(rule.quietEndMinute),
        );

  const handleSaved = (message: string) => {
    setEditing(null);
    setNotice(message);
  };

  const stats = [
    {
      key: "sent",
      label: copy.stats.sent,
      hint: copy.stats.sentHint,
      value: data.stats.sent,
      icon: Send,
      testId: "automation-stat-sent",
      tone: "bg-saffron-soft text-saffron-strong",
    },
    {
      key: "opened",
      label: copy.stats.opened,
      hint: copy.stats.openedHint,
      value: data.stats.opened,
      icon: Eye,
      testId: "automation-stat-opened",
      tone: "bg-mint-mist text-mint",
    },
    {
      key: "redeemed",
      label: copy.stats.redeemed,
      hint: copy.stats.redeemedHint,
      value: data.stats.redeemed,
      icon: Gift,
      testId: "automation-stat-redeemed",
      tone: "bg-plum-soft text-plum-ink",
    },
  ];

  return (
    <div>
      {/* Preview stats */}
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.key} className="card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-muted">{stat.label}</p>
                  <p
                    className="mt-1.5 font-display text-[2rem] leading-none font-semibold text-ink"
                    data-testid={stat.testId}
                  >
                    {stat.value}
                  </p>
                </div>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${stat.tone}`}>
                  <Icon size={18} aria-hidden />
                </span>
              </div>
              <p className="mt-2.5 text-[12px] leading-5 text-muted">{stat.hint}</p>
            </div>
          );
        })}
      </div>

      {notice ? (
        <div className="mb-5">
          <Alert tone="success">{notice}</Alert>
        </div>
      ) : null}

      {editing ? (
        <div className="mb-6">
          <AutomationRuleForm
            key={editing}
            rule={draft}
            counts={data.counts}
            sampleVars={data.sampleVars}
            onSaved={handleSaved}
            onCancel={() => setEditing(null)}
          />
        </div>
      ) : (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            <span className="font-semibold text-ink">{data.rules.filter((rule) => rule.active).length}</span>{" "}
            / {data.rules.length}
          </p>
          <button
            type="button"
            data-testid="automation-new-rule"
            onClick={() => {
              setNotice(null);
              setEditing("new");
            }}
            className="btn btn-primary btn-sm"
          >
            <Plus size={16} aria-hidden />
            {copy.builder.newTitle}
          </button>
        </div>
      )}

      {/* Rules */}
      <section aria-labelledby="automation-rules-title">
        <div>
          <p className="eyebrow">{copy.rules.eyebrow}</p>
          <h2
            id="automation-rules-title"
            className="mt-1 font-display text-2xl leading-tight font-semibold text-ink"
          >
            {copy.rules.title}
          </h2>
        </div>

        {data.rules.length === 0 ? (
          <div className="card mt-4 px-6 py-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron-soft text-saffron-strong">
              <BellRing size={22} aria-hidden />
            </span>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">{copy.rules.empty}</p>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 xl:grid-cols-2">
            {data.rules.map((rule) => (
              <li
                key={rule.id}
                className={`card p-5 ${rule.active ? "" : "bg-ivory/60"}`}
                data-testid="automation-rule-card"
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                      rule.active
                        ? "bg-mint-mist text-mint"
                        : "bg-ivory text-muted ring-1 ring-line"
                    }`}
                  >
                    <BellRing size={19} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-[15px] font-semibold ${rule.active ? "text-ink" : "text-muted"}`}
                      >
                        {rule.name}
                      </h3>
                      {rule.active ? (
                        <span className="badge badge-success">{copy.rules.active}</span>
                      ) : (
                        <span className="badge badge-neutral">{copy.rules.paused}</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[12px] text-muted">
                      {copy.triggers[rule.trigger].label} · {delaySummary(rule)}
                    </p>
                  </div>
                </div>

                <p className="mt-3 rounded-2xl bg-ivory px-3.5 py-3 text-[13px] leading-5 text-ink ring-1 ring-line">
                  {rule.message}
                </p>

                <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
                  <div>
                    <dt className="text-muted">{copy.rules.channelLabel}</dt>
                    <dd className="font-medium text-ink">{copy.channels[rule.channel]}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{copy.rules.delayLabel}</dt>
                    <dd className="font-medium text-ink">{delaySummary(rule)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{copy.builder.capLabel}</dt>
                    <dd className="font-medium text-ink">{copy.rules.capSummary(rule.monthlyCap)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{copy.builder.quietLabel}</dt>
                    <dd className="font-medium text-ink">{quietSummary(rule)}</dd>
                  </div>
                </dl>

                <p className="mt-2.5 text-[12px] text-muted">
                  {rule.lastRunAt
                    ? copy.rules.lastRun(formatDateTime(rule.lastRunAt, timezone, locale))
                    : copy.rules.neverRun}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  {rule.active ? (
                    <RuleRunForm
                      ruleId={rule.id}
                      runLabel={copy.rules.run}
                      runningLabel={copy.rules.running}
                    />
                  ) : null}
                  <form action={toggleAutomationRuleAction}>
                    <input type="hidden" name="id" value={rule.id} />
                    <button type="submit" className="btn btn-ghost btn-sm">
                      {rule.active ? (
                        <Pause size={14} aria-hidden />
                      ) : (
                        <Play size={14} aria-hidden />
                      )}
                      {rule.active ? copy.rules.pause : copy.rules.resume}
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => {
                      setNotice(null);
                      setEditing(rule.id);
                    }}
                    className="btn btn-secondary btn-sm"
                  >
                    <Pencil size={14} aria-hidden />
                    {copy.rules.edit}
                  </button>
                  <form
                    action={deleteAutomationRuleAction}
                    className="ms-auto"
                    onSubmit={(event) => {
                      if (!window.confirm(copy.rules.deleteConfirm)) event.preventDefault();
                    }}
                  >
                    <input type="hidden" name="id" value={rule.id} />
                    <button
                      type="submit"
                      className="btn btn-ghost btn-sm text-danger hover:bg-danger-soft"
                      aria-label={copy.rules.delete}
                    >
                      <Trash2 size={14} aria-hidden />
                      {copy.rules.delete}
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Send log */}
      <section aria-labelledby="automation-journal-title" className="mt-9">
        <div>
          <p className="eyebrow">{copy.journal.eyebrow}</p>
          <h2
            id="automation-journal-title"
            className="mt-1 font-display text-2xl leading-tight font-semibold text-ink"
          >
            {copy.journal.title}
          </h2>
        </div>

        {data.runs.length === 0 ? (
          <div className="card mt-4 px-6 py-8 text-center text-sm leading-6 text-muted">
            {copy.journal.empty}
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full min-w-[820px] text-start text-[13px]">
              <thead>
                <tr className="border-b border-line bg-ivory text-[11px] tracking-[0.08em] text-muted uppercase">
                  <th scope="col" className="px-4 py-3 text-start font-semibold">{copy.journal.date}</th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">{copy.journal.client}</th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">{copy.journal.rule}</th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">{copy.journal.channel}</th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">{copy.journal.message}</th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">{copy.journal.status}</th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">{copy.journal.actions}</th>
                </tr>
              </thead>
              <tbody>
                {data.runs.map((run) => (
                  <tr
                    key={run.id}
                    className="border-b border-line align-top last:border-b-0"
                    data-testid="automation-journal-row"
                    data-channel={run.channel}
                    data-client={run.clientCode}
                  >
                    <td className="px-4 py-3 whitespace-nowrap text-muted">
                      {formatDateTime(run.sentAt, timezone, locale)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Link href={`/clients/${run.clientCode}`} className="link font-medium">
                        {run.clientFirstName ? `${run.clientFirstName} · ` : ""}
                        {run.clientCode}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">{run.ruleName}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted">{copy.channels[run.channel]}</td>
                    <td className="max-w-[280px] px-4 py-3 text-ink">
                      <span className="line-clamp-3">{run.message}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-1.5">
                        <span className={`badge ${run.openedAt ? "badge-success" : "badge-neutral"}`}>
                          {run.openedAt ? copy.journal.opened : copy.journal.notOpened}
                        </span>
                        {run.openedAt ? (
                          <span className="text-[11px] text-muted">
                            {copy.journal.openedAt(formatDateTime(run.openedAt, timezone, locale))}
                          </span>
                        ) : null}
                        {run.redeemedAt ? (
                          <span className="badge badge-saffron">{copy.journal.redeemed}</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-1.5">
                        {run.channel === "whatsapp" ? (
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(run.message)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-secondary btn-sm whitespace-nowrap"
                          >
                            <MessageCircle size={14} aria-hidden />
                            {copy.journal.whatsappLink}
                          </a>
                        ) : null}
                        <form action={toggleRunRedeemedAction}>
                          <input type="hidden" name="runId" value={run.id} />
                          <button type="submit" className="btn btn-ghost btn-sm whitespace-nowrap">
                            {run.redeemedAt ? (
                              <Undo2 size={14} aria-hidden />
                            ) : (
                              <Check size={14} aria-hidden />
                            )}
                            {run.redeemedAt ? copy.journal.undoRedeemed : copy.journal.markRedeemed}
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
