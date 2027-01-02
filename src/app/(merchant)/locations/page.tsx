import { MapPin, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { requireManager } from "@/lib/auth";
import { TIMEZONES } from "@/lib/constants";
import { getI18n } from "@/lib/i18n/server";
import { getLocationStats } from "@/lib/locations";
import { LocationsManager, type LocationView } from "./locations-manager";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantLocations.meta.title };
}

export default async function LocationsPage() {
  const ctx = await requireManager();
  const { t } = await getI18n();
  const copy = t.merchantLocations;
  const stats = await getLocationStats(
    ctx.merchant.id,
    ctx.locations.map((location) => location.id),
  );

  const locations: LocationView[] = ctx.locations.map((location) => ({
    id: location.id,
    name: location.name,
    slug: location.slug,
    address: location.address,
    timezone: location.timezone,
    isActive: location.id === ctx.location.id,
    stats: stats.get(location.id) ?? {
      clients: 0,
      visits30d: 0,
      rewards30d: 0,
      activeDevices: 0,
      assignedMembers: 0,
    },
  }));

  return (
    <div>
      <PageHeader
        eyebrow={copy.header.eyebrow}
        title={copy.header.title}
        description={copy.header.description}
      />

      {ctx.role !== "owner" ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-mint-mist px-4 py-3.5 text-[13px] leading-6 text-accent-strong ring-1 ring-accent/10">
          <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden />
          <p>{copy.ownerOnly}</p>
        </div>
      ) : null}

      <LocationsManager
        locations={locations}
        isOwner={ctx.role === "owner"}
        canSwitch={ctx.locations.length > 1}
        timezones={[...TIMEZONES]}
      />

      {ctx.role === "owner" ? (
        <div className="mt-5">
          <Link href="/team" className="text-[13px] font-semibold text-accent hover:underline">
            <Plus size={14} className="me-1 inline" aria-hidden />
            {t.merchant.nav.team}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
