import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { listActiveRewards } from "@/lib/loyalty";
import { BrandingForm } from "./branding-form";

export const metadata: Metadata = { title: "Identité de la carte" };

export default async function BrandingPage() {
  const ctx = await requireMerchant();
  const rewards = await listActiveRewards(ctx.location.id);

  return (
    <div>
      <PageHeader
        eyebrow="Le programme"
        title="Identité de la carte"
        description="La carte ressemble à votre commerce, pas à un logiciel. Couleur, logo, phrase : chaque réglage s'affiche en direct sur l'aperçu et sur les cartes de vos clients."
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
