import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { listActiveRewards } from "@/lib/loyalty";
import { BrandingForm } from "./branding-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantBranding.metaTitle };
}

export default async function BrandingPage() {
  const ctx = await requireMerchant();
  const rewards = await listActiveRewards(ctx.location.id);
  const { t } = await getI18n();
  const b = t.merchantBranding;

  return (
    <div>
      <PageHeader
        eyebrow={b.eyebrow}
        title={b.title}
        description={b.description}
      />
      <BrandingForm
        merchantName={ctx.merchant.name}
        city={ctx.merchant.city}
        mode={ctx.program.mode}
        creditAmount={ctx.program.creditAmount}
        stampGoal={ctx.program.stampGoal}
        rewards={rewards}
        initial={{
          brandColor: ctx.merchant.brandColor,
          tagline: ctx.merchant.tagline,
          logoUrl: ctx.merchant.logoUrl,
        }}
      />
    </div>
  );
}
