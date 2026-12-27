import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { SignupForm } from "../_components/auth-forms";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.auth.meta.signup.title,
    description: t.auth.meta.signup.description,
  };
}

export default async function SignupPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  return <SignupForm />;
}
