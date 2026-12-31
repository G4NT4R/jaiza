/** Merchant — dashboard screen (KPIs, charts, recent activity, quick links). */
export const merchantDashboard = {
  meta: {
    title: "Tableau de bord",
  },
  visitsChart: {
    title: "Visites enregistrées sur 14 jours",
    visits: (count: number): string => (count > 1 ? "visites" : "visite"),
    peak: (count: number) => `Pic : ${count}`,
    ariaLabel: (total: number) => `${total} visites sur les 14 derniers jours`,
    barTitle: (label: string, count: number) =>
      `${label} : ${count} ${count > 1 ? "visites" : "visite"}`,
    today: "Auj.",
    description:
      "Chaque barre représente les visites créditées (tampons ou points ajoutés) un jour donné, dans le fuseau horaire du commerce.",
  },
  header: {
    stampsDescription:
      "Voici ce qui se passe au comptoir : qui revient, combien de visites, et qui a mérité sa récompense.",
    pointsDescription:
      "Voici ce qui se passe au comptoir : qui revient, combien de points cumulés, et qui a mérité sa récompense.",
    showQr: "Afficher le QR",
    scanCard: "Scanner une carte",
  },
  welcome: {
    title: "Votre programme est en ligne.",
    body: "Imprimez votre affiche QR et posez-la au comptoir pour recevoir vos premiers clients.",
    openPoster: "Ouvrir l'affiche",
  },
  kpis: {
    clients: {
      label: "Clients inscrits",
      sub: (count: number) => `+${count} au cours des 30 derniers jours`,
    },
    visits: {
      label: "Visites · 30 jours",
      sub: (rewards: number) =>
        `${rewards} récompense${rewards > 1 ? "s" : ""} remise${rewards > 1 ? "s" : ""} sur la période`,
    },
    returnRate: {
      label: "Taux de retour",
      sub: (clients: number) =>
        `${clients} client${clients > 1 ? "s" : ""} revenu${clients > 1 ? "s" : ""} au moins 2 fois`,
    },
    ready: {
      label: "Récompenses prêtes",
      subWithReward: (cost: number, unit: string) => `Clients à ${cost} ${unit} ou plus`,
      subWithoutReward: "Ajoutez une récompense pour en débloquer",
    },
  },
  readyClients: {
    eyebrow: "Au comptoir",
    title: "Prêts à récompenser",
    emptyWithReward: (cost: number, unit: string) =>
      `Personne n'a encore atteint ${cost} ${unit}. Dès que c'est le cas, le client apparaît ici.`,
    emptyWithoutReward: "Ajoutez une récompense pour que vos clients aient un palier à atteindre.",
    seeAll: (count: number) => `Voir les ${count} clients prêts`,
  },
  plan: {
    proBadge: "Jaiza Pro",
    proTitle: "Clients illimités, merci !",
    proBody:
      "Votre abonnement est actif. Gérez la formule ou la facturation simulée depuis votre espace abonnement.",
    manageSubscription: "Gérer mon abonnement",
    freeBadge: "Offre gratuite",
    freeUsage: (used: number, limit: number) => `${used} / ${limit} clients`,
    limitReached:
      "La limite de 30 clients est atteinte : les nouvelles cartes sont suspendues jusqu'au passage à Pro.",
    remaining: (count: number) =>
      `Encore ${count} carte${count > 1 ? "s" : ""} disponible${count > 1 ? "s" : ""} avant la limite de l'offre gratuite.`,
    upgrade: "Découvrir Jaiza Pro",
  },
  recent: {
    eyebrow: "Journal",
    title: "Dernières opérations",
    allClients: "Tous les clients",
    emptyTitle: "Aucune opération pour l'instant.",
    emptyBody:
      "Scannez la carte d'un client ou saisissez son code pour enregistrer sa première visite.",
    openScanner: "Ouvrir le scanner",
    noteCredit: "Visite",
    noteRedeem: "Récompense",
    noteAdjust: "Ajustement",
    labelCredit: "Visite créditée",
    labelRedeem: "Récompense remise",
    labelAdjust: "Ajustement manuel",
    balance: (value: number) => `solde ${value}`,
  },
  referral: {
    eyebrow: "Parrainage",
    title: "Filleuls et bonus de parrainage",
    disabled: "Parrainage désactivé",
    configure: "Configurer le parrainage",
    signupsLabel: "Filleuls inscrits",
    cameLabel: "Filleuls venus",
    conversion: (rate: number) => `${rate} % de conversion`,
    visitsLabel: "Visites générées",
    bonusesLabel: "Bonus distribués",
    total: (count: number) =>
      `${count} filleul${count > 1 ? "s" : ""} inscrit${count > 1 ? "s" : ""}`,
    pending: (count: number) =>
      count > 0 ? `${count} en attente de première visite` : "Aucun en attente",
    bonuses: (referrer: number, referrerUnit: string, referee: number, refereeUnit: string) =>
      `Bonus distribués : +${referrer} ${referrerUnit} aux parrains, +${referee} ${refereeUnit} aux filleuls`,
    empty:
      "Aucun parrainage pour l'instant. Activez l'option dans les règles du programme pour que vos clients partagent leur lien.",
    journalTitle: "Journal des crédits de parrainage",
    row: (
      referrerCode: string,
      refereeCode: string,
      referrerBonus: number,
      referrerUnit: string,
      refereeBonus: number,
      refereeUnit: string,
    ) => {
      const parts: string[] = [];
      if (referrerBonus > 0) parts.push(`+${referrerBonus} ${referrerUnit} au parrain`);
      if (refereeBonus > 0) parts.push(`+${refereeBonus} ${refereeUnit} au filleul`);
      return `${referrerCode} a parrainé ${refereeCode}${parts.length > 0 ? ` : ${parts.join(", ")}` : ""}`;
    },
    rowPending: (referrerCode: string, refereeCode: string) =>
      `${referrerCode} a invité ${refereeCode} · en attente de sa première visite`,
  },
  quickLinks: {
    rewardsTitle: "Récompenses",
    rewardsBody: (count: number) =>
      `${count} palier${count > 1 ? "s" : ""} actif${count > 1 ? "s" : ""} — ajustez les coûts ou ajoutez-en un nouveau.`,
    brandingTitle: "Identité de la carte",
    brandingBody:
      "Couleur, logo, phrase d'accueil : voyez la carte de vos clients changer en direct.",
    cashiersTitle: "Caissiers",
    cashiersBody:
      "Donnez au comptoir un accès limité au scanner, révocable à tout instant.",
  },
};

export type MerchantDashboardMessages = typeof merchantDashboard;
