"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { requireOwner } from "@/lib/auth";
import { isSubscriptionActive } from "@/lib/auth";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function subscribeAction(formData: FormData): Promise<void> {
  const ctx = await requireOwner();
  const plan = String(formData.get("plan") ?? "") === "annual" ? "annual" : "monthly";
  const now = Date.now();
  const periodDays = plan === "annual" ? 365 : 30;
  const currentPeriodEnd = now + periodDays * DAY_MS;

  if (ctx.subscription) {
    await db
      .update(subscriptions)
      .set({
        plan,
        status: "active",
        currentPeriodEnd,
        cancelAtPeriodEnd: false,
        updatedAt: now,
      })
      .where(eq(subscriptions.id, ctx.subscription.id));
  } else {
    await db.insert(subscriptions).values({
      id: crypto.randomUUID(),
      merchantId: ctx.merchant.id,
      plan,
      status: "active",
      currentPeriodEnd,
      cancelAtPeriodEnd: false,
      createdAt: now,
      updatedAt: now,
    });
  }
  revalidatePath("/", "layout");
  redirect(`/subscription?flash=pro-${plan}`);
}

export async function cancelSubscriptionAction(): Promise<void> {
  const ctx = await requireOwner();
  if (!isSubscriptionActive(ctx.subscription)) redirect("/subscription");
  await db
    .update(subscriptions)
    .set({ cancelAtPeriodEnd: true, updatedAt: Date.now() })
    .where(eq(subscriptions.id, ctx.subscription!.id));
  revalidatePath("/", "layout");
  redirect("/subscription?flash=canceling");
}

export async function resumeSubscriptionAction(): Promise<void> {
  const ctx = await requireOwner();
  if (!isSubscriptionActive(ctx.subscription)) redirect("/subscription");
  await db
    .update(subscriptions)
    .set({ cancelAtPeriodEnd: false, updatedAt: Date.now() })
    .where(eq(subscriptions.id, ctx.subscription!.id));
  revalidatePath("/", "layout");
  redirect("/subscription?flash=resumed");
}
