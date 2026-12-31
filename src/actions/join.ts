"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/lib/action-state";
import { AppError } from "@/lib/errors";
import { joinClient } from "@/lib/loyalty";

export async function joinAction(_prev: FormState, formData: FormData): Promise<FormState> {
  // Honeypot field: real visitors never see or fill it.
  if (String(formData.get("website") ?? "").trim().length > 0) {
    return { error: "Certaines informations sont invalides." };
  }
  const slug = String(formData.get("slug") ?? "");
  const email = String(formData.get("email") ?? "");
  const firstName = String(formData.get("firstName") ?? "");
  const termsAccepted = formData.get("termsAccepted") === "on";
  const privacyAccepted = formData.get("privacyAccepted") === "on";
  const marketingOptIn = formData.get("marketingOptIn") === "on";
  const birthdayMonthRaw = String(formData.get("birthdayMonth") ?? "").trim();
  const birthdayDayRaw = String(formData.get("birthdayDay") ?? "").trim();
  const birthdayMonth = birthdayMonthRaw.length > 0 ? Number(birthdayMonthRaw) : undefined;
  const birthdayDay = birthdayDayRaw.length > 0 ? Number(birthdayDayRaw) : undefined;
  const referralCode = String(formData.get("referralCode") ?? "").trim();

  let token = "";
  let existed = false;
  try {
    const result = await joinClient({
      slug,
      email,
      firstName,
      termsAccepted,
      privacyAccepted,
      marketingOptIn,
      birthdayMonth,
      birthdayDay,
      referralCode,
    });
    token = result.token;
    existed = result.existed;
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    console.error("joinAction", error);
    return { error: "Impossible de créer votre carte pour l'instant. Réessayez dans un instant." };
  }
  redirect(`/card/${token}?${existed ? "returning=1" : "new=1"}`);
}
