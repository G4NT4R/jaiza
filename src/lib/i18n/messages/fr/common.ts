/** Shared UI strings (theme, language, accessibility, common actions). */
export const common = {
  skipToContent: "Aller au contenu principal",
  backHome: "Retour à l'accueil",
  login: "Se connecter",
  signup: "Créer mon programme",
  logout: "Se déconnecter",
  language: {
    label: "Langue de l'affichage",
    pickerLabel: "Langue de l'interface",
    title: "Langue",
    description: "Choisissez la langue de l'interface : français, arabe ou anglais.",
    note: "Votre choix est enregistré dans un cookie sur cet appareil et s'applique à toutes les pages Jaiza.",
  },
  theme: {
    label: "Thème d'affichage",
    title: "Thème",
    light: "Clair",
    dark: "Sombre",
    system: "Système",
  },
  actions: {
    copy: "Copier",
    copied: "Copié !",
    printPoster: "Imprimer l'affiche",
  },
  autoRefresh: {
    label: "Se met à jour toute seule",
    title: (seconds: number) => `Actualisation automatique toutes les ${seconds} secondes`,
  },
  tiers: {
    bronze: "Bronze",
    silver: "Argent",
    gold: "Or",
  },
};

export type CommonMessages = typeof common;
