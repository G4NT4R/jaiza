import {
  ExternalLink,
  Info,
  KeyRound,
  Languages,
  ShieldCheck,
  Star,
  SunMoon,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LanguagePicker } from "@/components/language-toggle";
import { PageHeader } from "@/components/page-header";
import { ThemePicker } from "@/components/theme-toggle";
import { requireMerchant } from "@/lib/auth";
import { formatDateLong } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { GoogleReviewForm, PasswordForm, ProfileForm } from "./settings-forms";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantSettings.meta.title };
}

export default async function SettingsPage() {
  const ctx = await requireMerchant();
  const { locale, t } = await getI18n();
  const languageCopy = t.common.language;
  const copy = t.merchantSettings;

  return (
    <div>
      <PageHeader
        eyebrow={copy.header.eyebrow}
        title={copy.header.title}
        description={copy.header.description}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
        <div className="space-y-6">
          <section className="card p-5 sm:p-6" data-settings-language="">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-plum-soft text-plum-ink">
                <Languages size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">{languageCopy.title}</h2>
                <p className="text-[13px] text-muted">{languageCopy.description}</p>
              </div>
            </div>
            <div className="mt-5">
              <LanguagePicker />
            </div>
            <p className="mt-3 text-[12px] leading-5 text-muted">{languageCopy.note}</p>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-soft text-accent">
                <SunMoon size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">{copy.appearance.title}</h2>
                <p className="text-[13px] text-muted">
                  {copy.appearance.description}
                </p>
              </div>
            </div>
            <div className="mt-5">
              <ThemePicker />
            </div>
            <p className="mt-3 text-[12px] leading-5 text-muted">
              {copy.appearance.note}
            </p>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-soft text-accent">
                <UserRound size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">{copy.profile.title}</h2>
                <p className="text-[13px] text-muted">{copy.profile.description}</p>
              </div>
            </div>
            <div className="mt-5">
              <ProfileForm
                initial={{
                  userName: ctx.user.name,
                  email: ctx.user.email,
                  merchantName: ctx.merchant.name,
                  category: ctx.merchant.category,
                  city: ctx.merchant.city,
                }}
              />
            </div>
          </section>

          <section className="card p-5 sm:p-6" data-testid="settings-google-reviews">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-saffron-soft text-saffron-strong">
                <Star size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">
                  {copy.googleReviews.title}
                </h2>
                <p className="text-[13px] text-muted">{copy.googleReviews.description}</p>
              </div>
            </div>
            <div className="mt-5">
              <GoogleReviewForm
                initial={{
                  enabled: ctx.merchant.googleReviewsEnabled,
                  url: ctx.merchant.googleReviewsUrl ?? "",
                }}
              />
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-plum-soft text-plum-ink">
                <KeyRound size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">{copy.password.title}</h2>
                <p className="text-[13px] text-muted">{copy.password.description}</p>
              </div>
            </div>
            <div className="mt-5">
              <PasswordForm />
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="card p-5 sm:p-6">
            <p className="eyebrow">{copy.overview.eyebrow}</p>
            <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
              {copy.overview.title}
            </h2>
            <dl className="mt-4 space-y-3.5 text-sm">
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">{copy.overview.merchant}</dt>
                <dd className="text-end font-semibold text-ink">{ctx.merchant.name}</dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">{copy.overview.location}</dt>
                <dd className="text-end font-medium text-ink">{ctx.location.name}</dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">{copy.overview.city}</dt>
                <dd className="text-end font-medium text-ink">{ctx.merchant.city}</dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">{copy.overview.role}</dt>
                <dd className="text-end font-medium text-ink">
                  {ctx.role === "owner" ? copy.overview.roleOwner : copy.overview.roleStaff}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted">{copy.overview.memberSince}</dt>
                <dd className="text-end font-medium text-ink">
                  {formatDateLong(ctx.user.createdAt, ctx.location.timezone, locale)}
                </dd>
              </div>
            </dl>
            <Link href={`/j/${ctx.merchant.slug}`} target="_blank" className="btn btn-secondary btn-sm mt-5 w-full">
              <ExternalLink size={15} className="rtl:-scale-x-100" aria-hidden />
              {copy.overview.viewPublicPage}
            </Link>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldCheck size={16} className="text-accent" aria-hidden />
              {copy.data.title}
            </h2>
            <ul className="mt-3 space-y-2.5 text-[13px] leading-6 text-muted">
              <li>{copy.data.email}</li>
              <li>{copy.data.export}</li>
              <li>{copy.data.audit}</li>
            </ul>
          </section>

          <section className="rounded-3xl bg-mint-mist p-5 text-[13px] leading-6 text-accent-strong ring-1 ring-accent/10">
            <p className="flex items-start gap-2.5">
              <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
              <span>
                <strong className="font-semibold">{copy.demo.strong}</strong> {copy.demo.body}
              </span>
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
