import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { JaizaLogo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { getAuthContext, getSessionUser } from "@/lib/auth";
import { nowMs } from "@/lib/time";
import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = {
  title: "Configurer mon programme",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/onboarding");
  const existing = await getAuthContext();
  if (existing) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-ivory">
      <header className="border-b border-line/70 bg-ivory/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <JaizaLogo href="/" size={32} />
          <div className="flex items-center gap-3">
            <span className="hidden text-[13px] text-muted sm:block">
              Connecté en tant que <span className="font-medium text-ink">{user.email}</span>
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <OnboardingForm userName={user.name} memberSince={nowMs()} />
      </main>
    </div>
  );
}
