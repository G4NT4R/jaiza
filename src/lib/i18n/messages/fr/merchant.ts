/** Merchant space shell: mobile menu, sidebar and account footer. */
export const merchant = {
  sidebarLabel: "Espace commerçant",
  navLabel: "Navigation de l'espace commerçant",
  openMenu: "Ouvrir le menu",
  closeMenu: "Fermer le menu",
  menuTitle: "Menu de navigation",
  groups: {
    manage: "Pilotage",
    program: "Programme",
    account: "Équipe & compte",
  },
  nav: {
    dashboard: "Tableau de bord",
    analytics: "Analytique",
    automations: "Automatisations",
    scan: "Scanner une carte",
    clients: "Clients",
    rewards: "Récompenses",
    program: "Règles du programme",
    branding: "Identité de la carte",
    qr: "QR & affiche",
    cashiers: "Caissiers",
    subscription: "Abonnement",
    settings: "Réglages",
  },
  plan: {
    free: "Offre gratuite",
    pro: "Jaiza Pro",
    clients: "clients",
    unlimited: "Illimité",
    upgrade: "Passer à Pro →",
    proThanks: "Clients illimités. Merci de soutenir Jaiza !",
  },
};

export type MerchantMessages = typeof merchant;
