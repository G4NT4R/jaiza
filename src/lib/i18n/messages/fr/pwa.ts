/** Progressive Web App: install prompt, update toast and offline fallback page. */
export const pwa = {
  install: {
    region: "Installer l'application",
    title: "Installer Jaiza",
    body: "Ajoutez votre carte à l'écran d'accueil pour l'ouvrir en un geste, même hors ligne.",
    action: "Installer",
    dismiss: "Plus tard",
    close: "Fermer l'invitation",
  },
  update: {
    region: "Mise à jour de l'application",
    title: "Mise à jour disponible",
    body: "Une nouvelle version de Jaiza est prête.",
    action: "Mettre à jour",
    close: "Fermer",
  },
  offline: {
    metaTitle: "Hors ligne",
    eyebrow: "Hors ligne",
    title: "Vous êtes hors ligne.",
    body: "Cette page n'est pas encore enregistrée sur cet appareil. Revenez en ligne pour la consulter.",
    cardHint: "Une carte déjà ouverte reste disponible hors ligne.",
    retry: "Réessayer",
    home: "Retour à l'accueil",
  },
};

export type PwaMessages = typeof pwa;
