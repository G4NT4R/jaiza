/** Merchant — card identity page and live preview form. */
export const merchantBranding = {
  metaTitle: "Identité de la carte",
  eyebrow: "Le programme",
  title: "Identité de la carte",
  description:
    "La carte ressemble à votre commerce, pas à un logiciel. Couleur, logo, phrase : chaque réglage s'affiche en direct sur l'aperçu et sur les cartes de vos clients.",
  color: {
    heading: "Couleur de la carte",
    description: "Le fond de la carte, avec un texte toujours blanc.",
    presetNames: {
      "#0D5C4B": "Menthe zellige",
      "#5B2A56": "Aubergine",
      "#1E3A5F": "Bleu nuit",
      "#7A2E2E": "Brique",
      "#2F4858": "Ardoise",
    } as Record<string, string>,
    colorAria: (name: string) => `Couleur ${name}`,
    customAria: "Choisir une couleur personnalisée",
    customLabel: "Couleur libre",
    hexLabel: "Code hexadécimal",
    contrastOk: (ratio: string) => `Contraste ${ratio}:1 — lisible`,
    contrastLow: (ratio: string) =>
      `Contraste ${ratio}:1 avec le blanc : trop faible (4,5:1 minimum). Choisissez une teinte plus foncée.`,
    invalidHex: "Entrez une couleur hexadécimale valide, ex. #0D5C4B.",
  },
  logo: {
    heading: "Logo",
    hint: "PNG, JPEG ou WebP, 200 Ko maximum. Sans logo, les initiales du commerce s'affichent.",
    previewAlt: "Aperçu du logo",
    change: "Changer le logo",
    upload: "Importer un logo",
    remove: "Retirer",
    errors: {
      format: "Format refusé : utilisez un PNG, JPEG ou WebP.",
      tooHeavy: (kb: number) => `Logo trop lourd (${kb} Ko). 200 Ko maximum.`,
      read: "Impossible de lire ce fichier. Réessayez.",
    },
  },
  tagline: {
    heading: "Phrase d'accueil",
    hint: "Une ligne sous le nom du commerce, sur la carte. Facultatif.",
    placeholder: "Le café qui vous connaît.",
    suggestions: [
      "Le café qui vous connaît.",
      "Votre pause préférée, à deux pas.",
      "Les bons produits, près de chez vous.",
    ],
  },
  submit: {
    pending: "Enregistrement…",
    save: "Enregistrer l'identité",
    note: "Visible immédiatement sur les cartes et la page d'inscription.",
  },
  preview: {
    eyebrow: "Aperçu en direct",
    note: "Les récompenses affichées sont celles de votre programme actif. La marque Jaiza reste affichée dans le pied de page de la carte, quelle que soit la formule.",
  },
};

export type MerchantBrandingMessages = typeof merchantBranding;
