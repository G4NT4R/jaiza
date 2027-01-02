import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { db } from "@/db";
import { locations, merchantMembers, users } from "@/db/schema";
import { PageHeader } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { requireOwner } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { TeamManager, type TeamMemberView } from "./team-manager";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantTeam.meta.title };
}

export default async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireOwner();
  const { t } = await getI18n();
  const copy = t.merchantTeam;
  const sp = await searchParams;

  const rows = await db
    .select({
      member: merchantMembers,
      userName: users.name,
      userEmail: users.email,
      locationName: locations.name,
    })
    .from(merchantMembers)
    .innerJoin(users, eq(users.id, merchantMembers.userId))
    .leftJoin(locations, eq(locations.id, merchantMembers.locationId))
    .where(eq(merchantMembers.merchantId, ctx.merchant.id))
    .orderBy(asc(merchantMembers.createdAt));

  const members: TeamMemberView[] = rows.map((row) => ({
    id: row.member.id,
    userId: row.member.userId,
    name: row.userName,
    email: row.userEmail,
    role: row.member.role,
    locationId: row.member.locationId,
    locationName: row.locationName,
    createdAt: row.member.createdAt,
    isSelf: row.member.userId === ctx.user.id,
  }));

  return (
    <div>
      <PageHeader
        eyebrow={copy.header.eyebrow}
        title={copy.header.title}
        description={copy.header.description}
      />

      {sp.flash === "removed" ? (
        <div className="mb-5">
          <Alert tone="success">{copy.flash.removed}</Alert>
        </div>
      ) : null}

      <TeamManager
        members={members}
        locations={ctx.locations.map((location) => ({ id: location.id, name: location.name }))}
        timezone={ctx.location.timezone}
      />
    </div>
  );
}
