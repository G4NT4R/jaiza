import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { LegalDocument } from "../legal-ui";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.legal.notice.meta.title,
    description: t.legal.notice.meta.description,
  };
}

export default async function LegalNoticePage() {
  const { t } = await getI18n();
  return <LegalDocument doc={t.legal.notice} />;
}
