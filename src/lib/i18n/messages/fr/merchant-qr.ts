/** Merchant — QR code and printable poster page. */
export const merchantQr = {
  metaTitle: "QR & affiche",
  eyebrow: "Le programme",
  title: "QR & affiche",
  description:
    "Imprimez l'affiche et posez-la au comptoir : le client scanne, obtient sa carte en dix secondes, et chaque visite compte.",
  downloadQr: "Télécharger le QR (PNG)",
  link: {
    eyebrow: "Lien d'inscription",
    title: "Le lien derrière le QR",
    description:
      "Vous pouvez aussi le partager sur WhatsApp, Instagram ou votre vitrine. Il ouvre votre page d'inscription.",
    openClientPage: "Ouvrir la page client",
    copyShareMessage: "Copier le message de partage",
    shareMessage: (name: string, url: string) =>
      `Rejoignez le programme de fidélité ${name} : ${url}`,
  },
  tips: {
    heading: "Poser l'affiche au comptoir",
    print: "Imprimez en A4 portrait (l'affiche ci-contre est déjà formatée). Idéalement en couleur.",
    place: "Placez-la à hauteur de téléphone, près de la caisse ou sur le présentoir à cartes.",
    test: "Testez le QR avec votre propre téléphone avant de l'afficher.",
    freeLimit: (name: string, limit: number) =>
      `Offre gratuite : ${name} peut accueillir jusqu'à ${limit} clients. Au-delà, les nouvelles inscriptions sont suspendues jusqu'au passage à Pro.`,
  },
  poster: {
    programLabel: "Programme de fidélité",
    headlineLine1: "Scannez,",
    headlineLine2: "c'est",
    headlineAccent: "offert.",
    taglineFallback: "Votre carte de fidélité, directement sur votre téléphone.",
    qrAria: (name: string) => `QR code pour rejoindre le programme de fidélité de ${name}`,
    step1: "Scannez ce QR avec l'appareil photo de votre téléphone.",
    step2Stamps: (count: string, unit: string) =>
      `Obtenez votre carte : ${count} ${unit} à chaque visite.`,
    step2Points: (count: string, unit: string) => {
      void unit;
      return `Obtenez votre carte : ${count} points à chaque visite.`;
    },
    step3Reward: (title: string, cost: string, unit: string) =>
      `Cumulez et profitez de « ${title} » dès ${cost} ${unit}.`,
    step3Generic: "Cumulez et profitez des récompenses du programme.",
    noApp: (city: string) => `Aucune application à installer · ${city}`,
    poweredBy: "Propulsé par",
  },
};

export type MerchantQrMessages = typeof merchantQr;
