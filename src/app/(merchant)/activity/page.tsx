import { and, desc, eq, inArray, type SQL } from "drizzle-orm";
import { History, MapPin, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";
import { PageHeader } from "@/components/page-header";
import { requireManager } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantActivity.meta.title };
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireManager();
  const { locale, t } = await getI18n();
  const copy = t.merchantActivity;
  const sp = await searchParams;
  const requested = typeof sp.location === "string" ? sp.location : "";
  const allowedIds = ctx.locations.map((location) => location.id);
  const selectedLocationId =
    requested && allowedIds.includes(requested) ? requested : "";

  const filters: SQL[] = [eq(auditLogs.merchantId, ctx.merchant.id)];
  if (!ctx.allLocations) {
    filters.push(inArray(auditLogs.locationId, allowedIds));
  }
  if (selectedLocationId) {
    filters.push(eq(auditLogs.locationId, selectedLocationId));
  }

  const rows = await db
    .select()
    .from(auditLogs)
    .where(and(...filters))
    .orderBy(desc(auditLogs.createdAt))
    .limit(200);

  const locationNames = new Map(ctx.locations.map((location) => [location.id, location.name]));
  const roleLabels = t.merchant.roleNames;

  return (
    <div>
      <PageHeader
        eyebrow={copy.header.eyebrow}
        title={copy.header.title}
        description={copy.header.description}
      />

      <div className="card mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <form method="get" action="/activity" className="flex flex-wrap items-end gap-2">
          <div>
            <label className="label" htmlFor="activity-location">
              {copy.filters.label}
            </label>
            <select
              id="activity-location"
              name="location"
              defaultValue={selectedLocationId}
              className="input w-64"
            >
              {ctx.allLocations ? <option value="">{copy.filters.all}</option> : null}
              {ctx.locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-secondary">
            {copy.filters.apply}
          </button>
        </form>
        <p className="text-[13px] font-medium text-muted">
          {copy.count(rows.length)} · {copy.note}
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ivory text-muted ring-1 ring-line">
            <History size={20} aria-hidden />
          </span>
          <p className="mt-4 text-sm font-semibold text-ink">{copy.emptyTitle}</p>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted">{copy.emptyBody}</p>
        </div>
      ) : (
        <ul aria-label={copy.header.title} className="space-y-3">
          {rows.map((entry) => (
            <li key={entry.id} className="card flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:p-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mono rounded-md bg-ivory px-2 py-0.5 text-[11px] font-semibold text-muted ring-1 ring-line">
                    {entry.action}
                  </span>
                  <p className="text-sm font-semibold text-ink">{entry.summary}</p>
                </div>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
                  <span className="inline-flex items-center gap-1">
                    <UserRound size={13} aria-hidden />
                    {entry.actorLabel} · {roleLabels[entry.actorRole as keyof typeof roleLabels] ?? entry.actorRole}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={13} aria-hidden />
                    {entry.locationId
                      ? (locationNames.get(entry.locationId) ?? copy.merchantWide)
                      : copy.merchantWide}
                  </span>
                </p>
              </div>
              <time
                dateTime={new Date(entry.createdAt).toISOString()}
                className="shrink-0 text-[12px] font-medium text-muted"
              >
                {formatDateTime(entry.createdAt, ctx.location.timezone, locale)}
              </time>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
