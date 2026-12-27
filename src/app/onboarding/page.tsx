import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { getAuthContext, getSessionUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { nowMs } from "@/lib/time";
import { OnboardingForm } from "./onboarding-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.onboarding.meta.title,
    robots: { index: false, follow: false },
  };
}

export default async function OnboardingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/onboarding");
  const existing = await getAuthContext();
  if (existing) redirect("/dashboard");
  const { t } = await getI18n();

  return (
    <div className="min-h-screen bg-ivory">
      <header className="glass-header sticky top-3 z-40 mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-6xl items-center justify-between gap-3 rounded-full px-3 sm:px-4">
        <JaizaLogo href="/" size={30} />
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden text-[13px] text-muted sm:block">
            {t.onboarding.page.signedInAs}{" "}
            <span className="font-medium text-ink">{user.email}</span>
          </span>
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <OnboardingForm userName={user.name} memberSince={nowMs()} />
      </main>
    </div>
  );
}
