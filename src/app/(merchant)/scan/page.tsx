import { Info } from "lucide-react";
import type { Metadata } from "next";
import { CashierTerminal } from "@/components/cashier-terminal";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { listActiveRewards } from "@/lib/loyalty";

export const metadata: Metadata = { title: "Scanner une carte" };

export default async function ScanPage() {
  const ctx = await requireMerchant();
  const activeRewards = await listActiveRewards(ctx.location.id);

  return (
    <div>
      <PageHeader
        eyebrow="Comptoir"
        title="Scanner une carte"
        description="Un geste entre le client et sa récompense : scannez le QR de sa carte ou saisissez son code, puis ajoutez la visite."
      />

      <CashierTerminal
        terminalId={`owner-${ctx.location.id}`}
        merchantName={ctx.merchant.name}
        brandColor={ctx.merchant.brandColor}
        mode={ctx.program.mode}
        creditAmount={ctx.program.creditAmount}
        stampGoal={ctx.program.stampGoal}
        rewards={activeRewards.map((r) => ({ id: r.id, title: r.title, cost: r.cost }))}
      />

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-mint-mist px-4 py-3.5 text-[13px] leading-6 text-accent-strong ring-1 ring-accent/10">
        <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
        <p>
          <span className="font-semibold">Bon à savoir :</span> la caméra fonctionne sur HTTPS ou sur{" "}
          <span className="mono">localhost</span>. Sur un appareil sans caméra (ou en HTTP simple), la saisie du
          code reste disponible. En cas de coupure réseau, les visites créditées hors ligne sont mises en file
          d&apos;attente et synchronisées automatiquement dès le retour de la connexion — sans jamais compter
          deux fois.
        </p>
      </div>
    </div>
  );
}
