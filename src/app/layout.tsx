import type { Metadata, Viewport } from "next";
import { Cairo, Fraunces, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { PwaManager } from "@/components/pwa-manager";
import { LOCALE_META } from "@/lib/i18n/config";
import { I18nProvider } from "@/lib/i18n/provider";
import { getLocale } from "@/lib/i18n/server";
import { getStaticOrigin } from "@/lib/seo";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getStaticOrigin()),
  title: {
    default: "Jaiza — Chaque visite a sa récompense",
    template: "%s · Jaiza",
  },
  description:
    "Jaiza transforme votre comptoir en programme de fidélité : une carte sur le téléphone de vos clients, un QR à scanner, des récompenses qui se débloquent. Gratuit jusqu'à 30 clients.",
  applicationName: "Jaiza",
  appleWebApp: {
    capable: true,
    title: "Jaiza",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
  keywords: ["fidélité", "carte de fidélité", "tampons", "points", "Maroc", "commerce de proximité", "Jaiza"],
  openGraph: {
    title: "Jaiza — Chaque visite a sa récompense",
    description:
      "Le programme de fidélité des commerces de proximité au Maroc. Une carte sur le téléphone, un QR au comptoir, des récompenses concrètes.",
    siteName: "Jaiza",
    locale: "fr_MA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jaiza — Chaque visite a sa récompense",
    description: "La carte de fidélité de vos clients, sur leur téléphone. Gratuit jusqu'à 30 clients.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const meta = LOCALE_META[locale];

  return (
    <html
      lang={meta.htmlLang}
      dir={meta.dir}
      className={`${inter.variable} ${fraunces.variable} ${cairo.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Applies the stored theme before first paint. suppressHydrationWarning
            keeps extensions that inject tags into <head> from tripping hydration. */}
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <I18nProvider locale={locale}>
          {children}
          <PwaManager />
        </I18nProvider>
      </body>
    </html>
  );
}
