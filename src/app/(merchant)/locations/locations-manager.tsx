"use client";

import { CheckCircle2, ExternalLink, MapPin, Pencil, Plus, X } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  createLocationAction,
  switchLocationAction,
  updateLocationAction,
} from "@/actions/locations";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState, fieldError } from "@/lib/action-state";
import { useI18n } from "@/lib/i18n/provider";

export type LocationView = {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  timezone: string;
  isActive: boolean;
  stats: {
    clients: number;
    visits30d: number;
    rewards30d: number;
    activeDevices: number;
    assignedMembers: number;
  };
};

function EditLocationForm({
  location,
  timezones,
  onDone,
}: {
  location: LocationView;
  timezones: string[];
  onDone: () => void;
}) {
  const { t } = useI18n();
  const copy = t.merchantLocations;
  const [state, formAction] = useActionState(updateLocationAction, emptyFormState);

  useEffect(() => {
    if (state.ok) onDone();
  }, [state.ok, onDone]);

  return (
    <form action={formAction} className="mt-4 space-y-3 border-t border-line pt-4" noValidate>
      <input type="hidden" name="id" value={location.id} />
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor={`edit-location-name-${location.id}`}>
            {copy.edit.name}
          </label>
          <input
            id={`edit-location-name-${location.id}`}
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            defaultValue={location.name}
            className={`input ${fieldError(state, "name") ? "input-error" : ""}`}
          />
          {fieldError(state, "name") ? <p className="field-error">{fieldError(state, "name")}</p> : null}
        </div>
        <div>
          <label className="label" htmlFor={`edit-location-address-${location.id}`}>
            {copy.edit.address}
          </label>
          <input
            id={`edit-location-address-${location.id}`}
            name="address"
            type="text"
            maxLength={160}
            defaultValue={location.address ?? ""}
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor={`edit-location-timezone-${location.id}`}>
            {copy.edit.timezone}
          </label>
          <select
            id={`edit-location-timezone-${location.id}`}
            name="timezone"
            defaultValue={location.timezone}
            className="input"
          >
            {timezones.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SubmitButton size="sm" pendingText={copy.edit.pending}>
          {copy.edit.submit}
        </SubmitButton>
        <button type="button" onClick={onDone} className="btn btn-ghost btn-sm">
          {copy.edit.cancel}
        </button>
      </div>
    </form>
  );
}

function CreateLocationForm({ timezones }: { timezones: string[] }) {
  const { t } = useI18n();
  const copy = t.merchantLocations;
  const [state, formAction] = useActionState(createLocationAction, emptyFormState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <section className="card mt-5 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-mist text-accent">
          <Plus size={18} aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-xl leading-tight font-semibold text-ink">
            {copy.create.title}
          </h2>
          <p className="mt-1 text-[13px] leading-6 text-muted">{copy.create.description}</p>
        </div>
      </div>
      <form ref={formRef} action={formAction} className="mt-5 space-y-4" noValidate>
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}
        {state.ok && state.message ? <Alert tone="success">{state.message}</Alert> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="location-name">
              {copy.create.name}
            </label>
            <input
              id="location-name"
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={80}
              placeholder={copy.create.namePlaceholder}
              className={`input ${fieldError(state, "name") ? "input-error" : ""}`}
            />
            {fieldError(state, "name") ? <p className="field-error">{fieldError(state, "name")}</p> : null}
          </div>
          <div>
            <label className="label" htmlFor="location-address">
              {copy.create.address}
            </label>
            <input
              id="location-address"
              name="address"
              type="text"
              maxLength={160}
              placeholder={copy.create.addressPlaceholder}
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="location-timezone">
              {copy.create.timezone}
            </label>
            <select id="location-timezone" name="timezone" defaultValue="Africa/Casablanca" className="input">
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>
        <SubmitButton pendingText={copy.create.pending} icon={<Plus size={16} aria-hidden />}>
          {copy.create.submit}
        </SubmitButton>
      </form>
    </section>
  );
}

export function LocationsManager({
  locations,
  isOwner,
  canSwitch,
  timezones,
}: {
  locations: LocationView[];
  isOwner: boolean;
  canSwitch: boolean;
  timezones: string[];
}) {
  const { locale, t } = useI18n();
  const copy = t.merchantLocations;
  const [editingId, setEditingId] = useState<string | null>(null);
  const numberFormat = new Intl.NumberFormat(locale === "ar" ? "ar-MA" : locale === "en" ? "en-GB" : "fr-FR");

  return (
    <div>
      <ul aria-label={copy.listLabel} className="space-y-4">
        {locations.map((location) => (
          <li key={location.id} className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-saffron-soft text-saffron-strong">
                  <MapPin size={18} aria-hidden />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl leading-tight font-semibold text-ink">
                      {location.name}
                    </h2>
                    {location.isActive ? (
                      <span className="badge badge-mint">{copy.activeBadge}</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[13px] text-muted">
                    {location.address ?? "—"} · <span className="mono">/j/{location.slug}</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/j/${location.slug}`}
                  target="_blank"
                  className="btn btn-secondary btn-sm"
                >
                  <ExternalLink size={14} aria-hidden />
                  {copy.publicPage}
                </Link>
                {canSwitch && !location.isActive ? (
                  <form action={switchLocationAction}>
                    <input type="hidden" name="locationId" value={location.id} />
                    <button type="submit" className="btn btn-primary btn-sm">
                      <CheckCircle2 size={14} aria-hidden />
                      {copy.openPage}
                    </button>
                  </form>
                ) : null}
                {isOwner ? (
                  <button
                    type="button"
                    onClick={() => setEditingId(editingId === location.id ? null : location.id)}
                    className="btn btn-ghost btn-sm"
                    aria-expanded={editingId === location.id}
                  >
                    {editingId === location.id ? <X size={14} aria-hidden /> : <Pencil size={14} aria-hidden />}
                    {editingId === location.id ? copy.edit.cancel : copy.edit.title}
                  </button>
                ) : null}
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {(
                [
                  ["clients", location.stats.clients],
                  ["visits30d", location.stats.visits30d],
                  ["rewards30d", location.stats.rewards30d],
                  ["devices", location.stats.activeDevices],
                  ["members", location.stats.assignedMembers],
                ] as const
              ).map(([key, value]) => (
                <div key={key} className="rounded-2xl bg-ivory px-3.5 py-3 ring-1 ring-line">
                  <dt className="text-[11px] font-medium tracking-wide text-muted">{copy.stats[key]}</dt>
                  <dd className="mt-1 font-display text-2xl leading-none font-semibold text-ink">
                    {numberFormat.format(value)}
                  </dd>
                </div>
              ))}
            </dl>

            {isOwner && editingId === location.id ? (
              <EditLocationForm
                location={location}
                timezones={timezones}
                onDone={() => setEditingId(null)}
              />
            ) : null}
          </li>
        ))}
      </ul>

      {isOwner ? <CreateLocationForm timezones={timezones} /> : null}
    </div>
  );
}
