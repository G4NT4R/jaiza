"use client";

import { UserPlus, UserRoundCog, Users } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  createMemberAction,
  removeMemberAction,
  updateMemberAction,
} from "@/actions/team";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState, fieldError } from "@/lib/action-state";
import { clsx } from "clsx";
import { formatDateShort } from "@/lib/format";
import { useI18n } from "@/lib/i18n/provider";

export type TeamMemberView = {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: "owner" | "manager" | "cashier";
  locationId: string | null;
  locationName: string | null;
  createdAt: number;
  isSelf: boolean;
};

type LocationOption = { id: string; name: string };

const ROLE_BADGE: Record<TeamMemberView["role"], string> = {
  owner: "badge badge-plum",
  manager: "badge badge-mint",
  cashier: "badge badge-saffron",
};

function MemberRow({
  member,
  locations,
  timezone,
}: {
  member: TeamMemberView;
  locations: LocationOption[];
  timezone: string;
}) {
  const { locale, t } = useI18n();
  const copy = t.merchantTeam;
  const [state, formAction] = useActionState(updateMemberAction, emptyFormState);
  const [role, setRole] = useState<"manager" | "cashier">(
    member.role === "cashier" ? "cashier" : "manager",
  );
  const [locationId, setLocationId] = useState(member.locationId ?? "");
  const locked = member.role === "owner";

  function onRoleChange(next: "manager" | "cashier") {
    setRole(next);
    if (next === "cashier" && !locationId && locations[0]) {
      setLocationId(locations[0].id);
    }
    if (next === "manager") {
      // Managers may cover every location (empty value) or a single one.
    }
  }

  return (
    <li className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ivory text-muted ring-1 ring-line">
            {locked ? <UserRoundCog size={18} aria-hidden /> : <Users size={18} aria-hidden />}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg leading-tight font-semibold text-ink">
                {member.name}
              </h2>
              <span className={ROLE_BADGE[member.role]}>{copy.roles[member.role]}</span>
              {member.isSelf ? <span className="badge badge-neutral">{copy.you}</span> : null}
            </div>
            <p className="mt-1 truncate text-[13px] text-muted">{member.email}</p>
            <p className="mt-1 text-[12px] text-muted">
              {copy.scopeLocation}: {member.locationName ?? copy.allLocations} · {copy.since}{" "}
              {formatDateShort(member.createdAt, timezone, locale)}
            </p>
          </div>
        </div>
        <p className="max-w-xs text-[12px] leading-5 text-muted">{copy.roleHints[member.role]}</p>
      </div>

      {locked ? (
        <p className="mt-3 text-[12px] leading-5 text-muted">{copy.ownerLocked}</p>
      ) : (
        <div className="mt-4 border-t border-line pt-4">
          <form action={formAction} className="flex flex-wrap items-end gap-3" noValidate>
            <input type="hidden" name="id" value={member.id} />
            <div>
              <label className="label" htmlFor={`member-role-${member.id}`}>
                {copy.create.role}
              </label>
              <select
                id={`member-role-${member.id}`}
                name="role"
                value={role}
                onChange={(event) => onRoleChange(event.target.value as "manager" | "cashier")}
                className="input w-40"
              >
                <option value="manager">{copy.roles.manager}</option>
                <option value="cashier">{copy.roles.cashier}</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor={`member-location-${member.id}`}>
                {copy.create.location}
              </label>
              <select
                id={`member-location-${member.id}`}
                name="locationId"
                value={locationId}
                onChange={(event) => setLocationId(event.target.value)}
                className="input w-56"
              >
                {role === "manager" ? <option value="">{copy.create.locationAll}</option> : null}
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>
            <SubmitButton size="sm" pendingText={copy.updating}>
              {copy.update}
            </SubmitButton>
            {state.ok && state.message ? (
              <span className="text-[12px] font-medium text-accent" role="status">
                {state.message}
              </span>
            ) : null}
            {state.error ? (
              <span className="text-[12px] font-medium text-danger" role="alert">
                {state.error}
              </span>
            ) : null}
          </form>

          <form
            action={removeMemberAction}
            className="mt-3"
            onSubmit={(event) => {
              if (!window.confirm(copy.removeConfirm)) event.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={member.id} />
            <button type="submit" className="btn btn-ghost btn-sm text-danger">
              {copy.remove}
            </button>
          </form>
        </div>
      )}
    </li>
  );
}

export function TeamManager({
  members,
  locations,
  timezone,
}: {
  members: TeamMemberView[];
  locations: LocationOption[];
  timezone: string;
}) {
  const { t } = useI18n();
  const copy = t.merchantTeam;
  const [state, formAction] = useActionState(createMemberAction, emptyFormState);
  const formRef = useRef<HTMLFormElement>(null);
  const [role, setRole] = useState<"manager" | "cashier">("cashier");
  const [locationId, setLocationId] = useState(locations[0]?.id ?? "");

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  function onRoleChange(next: "manager" | "cashier") {
    setRole(next);
    if (next === "cashier" && !locationId && locations[0]) {
      setLocationId(locations[0].id);
    }
  }

  return (
    <div>
      <section className="card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-mist text-accent">
            <UserPlus size={18} aria-hidden />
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
              <label className="label" htmlFor="team-name">
                {copy.create.name}
              </label>
              <input
                id="team-name"
                name="name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="off"
                className={`input ${fieldError(state, "name") ? "input-error" : ""}`}
              />
              {fieldError(state, "name") ? (
                <p className="field-error">{fieldError(state, "name")}</p>
              ) : null}
            </div>
            <div>
              <label className="label" htmlFor="team-email">
                {copy.create.email}
              </label>
              <input
                id="team-email"
                name="email"
                type="email"
                required
                autoComplete="off"
                className={`input ${fieldError(state, "email") ? "input-error" : ""}`}
              />
              {fieldError(state, "email") ? (
                <p className="field-error">{fieldError(state, "email")}</p>
              ) : null}
            </div>
            <div>
              <label className="label" htmlFor="team-password">
                {copy.create.password}
              </label>
              <input
                id="team-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                aria-invalid={fieldError(state, "password") ? true : undefined}
                className={`input ${fieldError(state, "password") ? "input-error" : ""}`}
              />
              {fieldError(state, "password") ? (
                <p className="field-error">{fieldError(state, "password")}</p>
              ) : (
                <p className="hint">{copy.create.passwordHint}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="team-role">
                  {copy.create.role}
                </label>
                <select
                  id="team-role"
                  name="role"
                  value={role}
                  onChange={(event) => onRoleChange(event.target.value as "manager" | "cashier")}
                  className="input"
                >
                  <option value="cashier">{copy.roles.cashier}</option>
                  <option value="manager">{copy.roles.manager}</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="team-location">
                  {copy.create.location}
                </label>
                <select
                  id="team-location"
                  name="locationId"
                  value={locationId}
                  onChange={(event) => setLocationId(event.target.value)}
                  className="input"
                >
                  {role === "manager" ? <option value="">{copy.create.locationAll}</option> : null}
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton icon={<UserPlus size={16} aria-hidden />} pendingText={copy.create.pending}>
              {copy.create.submit}
            </SubmitButton>
            <p className="text-[12px] leading-5 text-muted">
              {copy.roleHints[role as "manager" | "cashier"]}
            </p>
          </div>
        </form>
      </section>

      <ul aria-label={copy.listLabel} className="mt-5 space-y-4">
        {members.length === 0 ? (
          <li className={clsx("card p-6 text-sm text-muted")}>{copy.empty}</li>
        ) : (
          members.map((member) => (
            <MemberRow key={member.id} member={member} locations={locations} timezone={timezone} />
          ))
        )}
      </ul>
    </div>
  );
}
