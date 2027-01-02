"use client";

import {
  BellRing,
  ChartColumn,
  CreditCard,
  Gift,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Palette,
  QrCode,
  ScanLine,
  Settings,
  SlidersHorizontal,
  Smartphone,
  UserRoundCog,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { clsx } from "clsx";
import { logoutAction } from "@/actions/auth";
import { switchLocationAction } from "@/actions/locations";
import type { MemberRole } from "@/lib/auth";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { initials } from "@/lib/format";
import { useI18n } from "@/lib/i18n/provider";

type NavKey =
  | "dashboard"
  | "analytics"
  | "automations"
  | "scan"
  | "clients"
  | "rewards"
  | "program"
  | "branding"
  | "qr"
  | "cashiers"
  | "subscription"
  | "settings"
  | "locations"
  | "team"
  | "activity";
type GroupKey = "manage" | "program" | "account" | "network";
type NavItem = {
  href: string;
  labelKey: NavKey;
  icon: typeof LayoutDashboard;
  roles: MemberRole[];
};
const OWNER_MANAGER: MemberRole[] = ["owner", "manager"];

const NAV_GROUPS: { titleKey: GroupKey; items: NavItem[] }[] = [
  {
    titleKey: "manage",
    items: [
      { href: "/dashboard", labelKey: "dashboard", icon: LayoutDashboard, roles: OWNER_MANAGER },
      { href: "/analytics", labelKey: "analytics", icon: ChartColumn, roles: OWNER_MANAGER },
      { href: "/automations", labelKey: "automations", icon: BellRing, roles: OWNER_MANAGER },
      { href: "/scan", labelKey: "scan", icon: ScanLine, roles: ["owner", "manager", "cashier"] },
      { href: "/clients", labelKey: "clients", icon: Users, roles: OWNER_MANAGER },
    ],
  },
  {
    titleKey: "program",
    items: [
      { href: "/rewards", labelKey: "rewards", icon: Gift, roles: OWNER_MANAGER },
      { href: "/program", labelKey: "program", icon: SlidersHorizontal, roles: OWNER_MANAGER },
      { href: "/branding", labelKey: "branding", icon: Palette, roles: OWNER_MANAGER },
      { href: "/qr", labelKey: "qr", icon: QrCode, roles: OWNER_MANAGER },
    ],
  },
  {
    titleKey: "network",
    items: [
      { href: "/locations", labelKey: "locations", icon: MapPin, roles: OWNER_MANAGER },
      { href: "/team", labelKey: "team", icon: UserRoundCog, roles: ["owner"] },
      { href: "/activity", labelKey: "activity", icon: History, roles: OWNER_MANAGER },
    ],
  },
  {
    titleKey: "account",
    items: [
      { href: "/cashiers", labelKey: "cashiers", icon: Smartphone, roles: OWNER_MANAGER },
      { href: "/subscription", labelKey: "subscription", icon: CreditCard, roles: ["owner"] },
      { href: "/settings", labelKey: "settings", icon: Settings, roles: OWNER_MANAGER },
    ],
  },
];

export type MerchantShellProps = {
  children: ReactNode;
  user: { name: string; email: string };
  merchant: { name: string; locationName: string; brandColor: string };
  role: MemberRole;
  locations: { id: string; name: string }[];
  activeLocationId: string;
  plan: { isPro: boolean; clientCount: number; freeLimit: number };
};

export function MerchantShell({
  children,
  user,
  merchant,
  role,
  locations,
  activeLocationId,
  plan,
}: MerchantShellProps) {
  const { t } = useI18n();
  const copy = t.merchant;
  const pathname = usePathname();
  const homeHref = role === "cashier" ? "/scan" : "/dashboard";
  // The drawer remembers which page it was opened on, so navigating to another page closes it.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => {
    setOpenPath(null);
    // Give the drawer a frame to unmount (and the background back its inert state) before refocusing.
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenPath(null);
        window.requestAnimationFrame(() => triggerRef.current?.focus());
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !panel.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    // If the viewport grows to desktop while the drawer is open, drop it quietly.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => {
      if (desktop.matches) setOpenPath(null);
    };
    desktop.addEventListener("change", onDesktop);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      desktop.removeEventListener("change", onDesktop);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-5">
        <JaizaLogo href={homeHref} size={32} />
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <ThemeToggle />
          <button
            ref={closeRef}
            type="button"
            onClick={closeMenu}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-ink/5 lg:hidden"
            aria-label={copy.closeMenu}
          >
            <X size={19} aria-hidden />
          </button>
        </div>
      </div>

      <div className="px-4">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-ivory p-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold text-white shadow-sm"
            style={{ background: merchant.brandColor }}
          >
            {initials(merchant.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{merchant.name}</p>
            {locations.length > 1 ? (
              <form action={switchLocationAction} className="mt-1">
                <label className="sr-only" htmlFor="shell-location-switch">
                  {copy.switchLocation}
                </label>
                <select
                  id="shell-location-switch"
                  name="locationId"
                  defaultValue={activeLocationId}
                  aria-label={copy.switchLocation}
                  onChange={(event) => event.currentTarget.form?.requestSubmit()}
                  className="w-full max-w-full cursor-pointer truncate rounded-lg border border-line bg-surface px-1.5 py-1 text-[12px] font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </form>
            ) : (
              <p className="truncate text-[12px] text-muted">{merchant.locationName}</p>
            )}
          </div>
        </div>
      </div>

      <nav aria-label={copy.navLabel} className="mt-4 flex-1 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group) => {
          const items = group.items.filter((item) => item.roles.includes(role));
          if (items.length === 0) return null;
          return (
          <div key={group.titleKey} className="mb-5">
            <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
              {copy.groups[group.titleKey]}
            </p>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition",
                        active
                          ? "bg-mint text-white shadow-[0_8px_18px_-10px_rgba(13,92,75,0.8)]"
                          : "text-ink/80 hover:bg-mint-mist hover:text-ink",
                      )}
                    >
                      <Icon size={18} className={active ? "text-white" : "text-muted"} aria-hidden />
                      {copy.nav[item.labelKey]}
                      {item.href === "/clients" ? (
                        <span
                          className={clsx(
                            "ms-auto rounded-full px-2 py-0.5 text-[11px] font-semibold",
                            active ? "bg-white/20 text-white" : "bg-ivory text-muted ring-1 ring-line",
                          )}
                        >
                          {plan.clientCount}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-line p-4">
        <div className="rounded-2xl bg-ivory p-3.5 ring-1 ring-line">
          <div className="flex items-center justify-between gap-2">
            <span className={clsx("badge", plan.isPro ? "badge-plum" : "badge-mint")}>
              {plan.isPro ? copy.plan.pro : copy.plan.free}
            </span>
            {!plan.isPro ? (
              <span className="text-[12px] font-medium text-muted">
                {plan.clientCount}/{plan.freeLimit} {copy.plan.clients}
              </span>
            ) : (
              <span className="text-[12px] font-medium text-muted">{copy.plan.unlimited}</span>
            )}
          </div>
          {!plan.isPro ? (
            <>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                <div
                  className={clsx(
                    "h-full rounded-full transition-[width]",
                    plan.clientCount >= plan.freeLimit ? "bg-danger" : "bg-mint",
                  )}
                  style={{ width: `${Math.min(100, Math.round((plan.clientCount / plan.freeLimit) * 100))}%` }}
                />
              </div>
              {role === "owner" ? (
                <Link href="/subscription" className="mt-3 inline-flex text-[12px] font-semibold text-accent hover:underline">
                  {copy.plan.upgrade}
                </Link>
              ) : null}
            </>
          ) : (
            <p className="mt-2 text-[12px] leading-5 text-muted">{copy.plan.proThanks}</p>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2.5 px-1">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-saffron-soft text-[12px] font-bold text-saffron-strong">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] font-semibold text-ink">{user.name}</p>
            <p className="truncate text-[11px] text-muted">
              {user.email} · {copy.roleNames[role]}
            </p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              title={t.common.logout}
              aria-label={t.common.logout}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-danger-soft hover:text-danger"
            >
              <LogOut size={17} aria-hidden />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory">
      <a
        href="#merchant-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[60] focus:rounded-full focus:border focus:border-line focus:bg-surface focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-pop"
      >
        {t.common.skipToContent}
      </a>

      {/* Desktop sidebar */}
      <aside
        aria-label={copy.sidebarLabel}
        className="fixed inset-y-0 start-0 z-40 hidden w-[268px] border-e border-line bg-surface lg:block print:hidden"
      >
        {sidebar}
      </aside>

      {/* Mobile top bar */}
      <header
        className="glass-header sticky top-3 z-30 mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-6xl items-center justify-between gap-3 rounded-full px-3 sm:px-4 lg:hidden print:hidden"
        inert={open || undefined}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpenPath(pathname)}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink transition hover:bg-ink/5"
          aria-label={copy.openMenu}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? "merchant-mobile-menu" : undefined}
        >
          <Menu size={20} aria-hidden />
        </button>
        <JaizaLogo href={homeHref} size={26} />
        <div className="flex items-center gap-1.5">
          <LanguageToggle />
          <ThemeToggle />
          <span
            className="flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-[12px] font-bold text-white"
            style={{ background: merchant.brandColor }}
            aria-hidden
          >
            {initials(merchant.name)}
          </span>
        </div>
      </header>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 animate-fade-in cursor-pointer bg-black/45 backdrop-blur-[2px]"
            onClick={closeMenu}
            aria-label={copy.closeMenu}
            tabIndex={-1}
          />
          <div
            id="merchant-mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="merchant-menu-title"
            className="absolute inset-y-3 start-3 flex w-[288px] max-w-[calc(86vw-12px)] animate-drawer-in flex-col overflow-hidden rounded-[28px] border border-line bg-surface shadow-pop"
          >
            <h2 id="merchant-menu-title" className="sr-only">
              {copy.menuTitle}
            </h2>
            {sidebar}
          </div>
        </div>
      ) : null}

      <div className="lg:ps-[268px] print:ps-0" inert={open || undefined}>
        <main
          id="merchant-main"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-9 print:max-w-none print:p-0"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
