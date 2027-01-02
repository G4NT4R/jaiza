import "server-only";

import { db } from "@/db";
import { auditLogs, type AUDIT_ACTOR_VALUES } from "@/db/schema";

export type AuditActorType = (typeof AUDIT_ACTOR_VALUES)[number];

export type AuditEvent = {
  merchantId: string;
  locationId?: string | null;
  actorType: AuditActorType;
  actorUserId?: string | null;
  actorLabel: string;
  actorRole: string;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, unknown> | null;
};

type MemberAuditContext = {
  merchant: { id: string };
  location: { id: string };
  user: { id: string; name: string };
  role: "owner" | "manager" | "cashier";
};

/** Convenience wrapper for signed-in team members acting on a location. */
export async function auditMember(
  ctx: MemberAuditContext,
  event: {
    action: string;
    summary: string;
    locationId?: string | null;
    entityType?: string | null;
    entityId?: string | null;
    metadata?: Record<string, unknown> | null;
  },
): Promise<void> {
  await logAudit({
    merchantId: ctx.merchant.id,
    locationId: event.locationId === undefined ? ctx.location.id : event.locationId,
    actorType: ctx.role,
    actorUserId: ctx.user.id,
    actorLabel: ctx.user.name,
    actorRole: ctx.role,
    action: event.action,
    entityType: event.entityType,
    entityId: event.entityId,
    summary: event.summary,
    metadata: event.metadata,
  });
}

/**
 * Appends an entry to the team activity & security journal.
 * Logging must never break the action being performed: failures are reported to the server log only.
 */
export async function logAudit(event: AuditEvent): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      merchantId: event.merchantId,
      locationId: event.locationId ?? null,
      actorType: event.actorType,
      actorUserId: event.actorUserId ?? null,
      actorLabel: event.actorLabel.slice(0, 120),
      actorRole: event.actorRole,
      action: event.action,
      entityType: event.entityType ?? null,
      entityId: event.entityId ?? null,
      summary: event.summary.slice(0, 240),
      metadata: event.metadata ? JSON.stringify(event.metadata) : null,
      createdAt: Date.now(),
    });
  } catch (error) {
    console.error("audit log failed", error);
  }
}
