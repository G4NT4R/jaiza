import type { MetadataRoute } from "next";
import { getOrigin } from "@/lib/url";

/** Keep private app areas, cashier links and one-time tokens out of search engines. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await getOrigin();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/clients",
        "/rewards",
        "/program",
        "/branding",
        "/qr",
        "/cashiers",
        "/subscription",
        "/settings",
        "/analytics",
        "/automations",
        "/onboarding",
        "/cashier",
        "/card/",
        "/c/",
        "/api/",
      ],
    },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
