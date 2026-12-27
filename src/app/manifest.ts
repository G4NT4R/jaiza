import type { MetadataRoute } from "next";

/**
 * Web app manifest for the installable client card. Icons are generated from
 * the same emerald/saffron emblem as the favicon; the maskable and Apple
 * variants are full-bleed squares so the OS can apply its own mask.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Jaiza — Carte de fidélité",
    short_name: "Jaiza",
    description:
      "Votre carte de fidélité sur le téléphone : un QR au comptoir, un tampon par visite et des récompenses concrètes.",
    lang: "fr",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#fbf7f0",
    theme_color: "#0D5C4B",
    categories: ["business", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
