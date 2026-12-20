"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/action-state";
import { requireOwner, type TerminalContext } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { adjustClient } from "@/lib/loyalty";

function ownerTerminal(ctx: Awaited<ReturnType<typeof requireOwner>>): TerminalContext {
  return {
    actorType: "owner",
    locationId: ctx.location.id,
    merchantId: ctx.merchant.id,
    merchant: ctx.merchant,
    location: ctx.location,
    program: ctx.program,
    userId: ctx.user.id,
  };
}

export async function adjustClientAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireOwner();
  const code = String(formData.get("code") ?? "");
  const delta = Number(String(formData.get("delta") ?? "").trim());
  const reason = String(formData.get("reason") ?? "");
  const direction = String(formData.get("direction") ?? "add");
  const signed = direction === "remove" ? -Math.abs(delta) : Math.abs(delta);
  if (direction !== "add" && direction !== "remove") {
    return { error: "Choisissez d'ajouter ou de retirer." };
  }
  try {
    const result = await adjustClient(ownerTerminal(ctx), code, Math.trunc(signed), reason);
    revalidatePath("/", "layout");
    const label = ctx.program.mode === "points" ? "points" : "tampons";
    const sign = result.amount > 0 ? "+" : "";
    return {
      ok: true,
      message: `Solde ajusté (${sign}${result.amount} ${label}). Nouveau solde : ${result.snapshot.balance}.`,
    };
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    console.error("adjustClientAction", error);
    return { error: "L'ajustement n'a pas pu être enregistré. Réessayez." };
  }
}
