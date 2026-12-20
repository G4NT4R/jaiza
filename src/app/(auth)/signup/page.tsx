import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { SignupForm } from "../_components/auth-forms";

export const metadata: Metadata = {
  title: "Créer mon programme",
  description: "Créez votre programme de fidélité Jaiza en cinq minutes. Gratuit jusqu'à 30 clients.",
};

export default async function SignupPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  return <SignupForm />;
}
