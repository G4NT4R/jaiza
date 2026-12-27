import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { LegalDocument } from "../legal-ui";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.legal.privacy.meta.title,
    description: t.legal.privacy.meta.description,
  };
}

export default async function PrivacyPage() {
  const { t } = await getI18n();
  return <LegalDocument doc={t.legal.privacy} />;
}
