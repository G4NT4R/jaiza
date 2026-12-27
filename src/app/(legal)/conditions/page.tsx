import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { LegalDocument } from "../legal-ui";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.legal.conditions.meta.title,
    description: t.legal.conditions.meta.description,
  };
}

export default async function TermsPage() {
  const { t } = await getI18n();
  return <LegalDocument doc={t.legal.conditions} />;
}
