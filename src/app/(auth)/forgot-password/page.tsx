import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { ForgotForm } from "../_components/auth-forms";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.auth.meta.forgot.title,
    description: t.auth.meta.forgot.description,
  };
}

export default function ForgotPasswordPage() {
  return <ForgotForm />;
}
