import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { ResetForm } from "../../_components/auth-forms";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.auth.meta.reset.title,
    description: t.auth.meta.reset.description,
    robots: { index: false, follow: false },
  };
}

export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <ResetForm token={token} />;
}
