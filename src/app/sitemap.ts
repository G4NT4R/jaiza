import type { MetadataRoute } from "next";
import { getOrigin } from "@/lib/url";

/** Public, indexable pages. Private merchant, cashier and token pages stay out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await getOrigin();
  const lastModified = new Date();
  return [
    { url: `${origin}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/j/cafe-zellige`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/conditions`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${origin}/confidentialite`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${origin}/mentions-legales`, lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];
}
