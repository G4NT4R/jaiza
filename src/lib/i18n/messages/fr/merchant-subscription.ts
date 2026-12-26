/** Merchant — subscription page and cancel form. */
export const merchantSubscription = {
  meta: {
    title: "Abonnement",
  },
  header: {
    eyebrow: "Équipe & compte",
    title: "Abonnement",
    description:
      "Commencez gratuitement, sans limite de temps. Passez à Pro quand votre fichier grandit : 30 clients, c'est le moment de débloquer la suite.",
  },
  flash: {
    monthlyTitle: "Bienvenue dans Jaiza Pro — formule mensuelle.",
    monthlyBody: "Votre espace est débloqué : clients et caissiers illimités.",
    annualTitle: "Bienvenue dans Jaiza Pro — formule annuelle.",
    annualBody: "Votre espace est débloqué pour 12 mois : clients et caissiers illimités.",
    simulated: "Paiement simulé : aucune carte n'a été demandée, aucun montant n'a été prélevé.",
    cancelingTitle: "Résiliation enregistrée.",
    cancelingBody: (periodEnd: string) =>
      `Jaiza Pro reste actif jusqu'au ${periodEnd}, puis votre compte repasse automatiquement sur l'offre gratuite. Vos clients et leurs soldes sont conservés.`,
    resumedTitle: "Résiliation annulée.",
    resumedBody: (periodEnd: string) =>
      `Jaiza Pro reste actif sans interruption jusqu'au ${periodEnd}.`,
    fallbackPeriodEnd: "terme de la période",
  },
  overFree: {
    title: "Votre offre gratuite est pleine.",
    body: (clientCount: number, clientLimit: number, cashierLimit: number) =>
      `Les nouvelles cartes sont suspendues au-delà de ${clientLimit} clients (ou ${cashierLimit} caissiers). Vos ${clientCount} clients existants gardent leur carte et leur solde : rien n'est supprimé. Passez à Pro pour accueillir la suite.`,
  },
  current: {
    label: "Votre formule aujourd'hui",
    proMonthly: "Jaiza Pro · mensuel",
    proAnnual: "Jaiza Pro · annuel",
    free: "Offre gratuite",
    activeUntil: "Actif jusqu'au",
    cancelingSuffix: ", puis retour à l'offre gratuite.",
    priceAnnual: (annual: string, monthly: string) =>
      `${annual} par an, soit ${monthly} par mois.`,
    priceMonthly: (monthly: string) => `${monthly} par mois.`,
    expired: (date: string) =>
      `Votre abonnement Pro a expiré le ${date}. Vous pouvez le réactiver à tout moment.`,
    freeUsage: (
      clientCount: number,
      clientLimit: number,
      deviceCount: number,
      cashierLimit: number,
    ) =>
      `Sans limite de temps. ${clientCount} client${clientCount > 1 ? "s" : ""} sur ${clientLimit} · ${deviceCount} caissier${deviceCount > 1 ? "s" : ""} sur ${cashierLimit}.`,
    resumePending: "Reprise…",
    resume: "Reprendre mon abonnement",
  },
  usage: {
    clients: "clients",
    cashiers: "caissiers",
    viewClients: "Voir mes clients",
  },
  features: {
    free: [
      "Jusqu'à 30 clients",
      "Jusqu'à 3 caissiers",
      "Carte de fidélité sur le téléphone des clients",
      "Mode tampons ou points, récompenses illimitées",
      "QR, affiche à imprimer et export CSV",
      "Identité de la carte (couleur, logo, phrase)",
    ],
    pro: [
      "Clients illimités — aucune coupure au 31e client",
      "Caissiers illimités pour toute l'équipe",
      "Toutes les fonctionnalités de l'offre gratuite",
      "Export CSV complet de votre fichier clients",
      "La même carte et la même identité, signature Jaiza comprise",
    ],
  },
  plans: {
    free: {
      eyebrow: "Pour démarrer",
      name: "Gratuit",
      per: "/ toujours",
      description:
        "Le programme complet pour un commerce qui démarre. Pas de carte bancaire, pas de date d'expiration.",
      willReturn: "Vous y repasserez à la fin de la période.",
      cancelHint: "Résiliez Pro pour revenir à l'offre gratuite à la fin de la période.",
    },
    monthly: {
      eyebrow: "Pour grandir",
      name: "Pro · mensuel",
      per: "/ mois",
      description: "Sans engagement. Passez à Pro le jour où vous accueillez votre 31e client.",
      activate: "Activer Pro mensuel",
      switchTo: "Passer au mensuel",
    },
    annual: {
      badge: "2 mois offerts",
      eyebrow: "Le plus choisi",
      name: "Pro · annuel",
      per: "/ an",
      equivalent: (monthly: string) =>
        `Soit ${monthly} par mois, payés une fois. Le choix des commerces installés.`,
      activate: "Activer Pro annuel",
      switchTo: "Passer à l'annuel",
    },
  },
  actions: {
    currentPlan: "Votre formule actuelle",
    activating: "Activation…",
  },
  demo: {
    title: "Comment ça marche dans cette démo",
    introBefore: "Jaiza est un projet portfolio : le paiement est",
    introStrong: "simulé",
    introAfter:
      ". Aucune carte bancaire n'est demandée, aucun prestataire de paiement n'est appelé et aucun montant n'est prélevé. Cliquer sur « Activer » enregistre simplement un abonnement actif dans la base de démonstration, avec une échéance à 30 jours (mensuel) ou 365 jours (annuel).",
    production:
      "En production, ces mêmes boutons ouvriraient une session de paiement sécurisée (Stripe ou équivalent) et l'abonnement ne serait activé qu'à la confirmation du paiement.",
    noCommitmentTitle: "Sans engagement",
    noCommitmentBody:
      "Résiliez en un clic, l'accès court jusqu'à la fin de la période.",
    dataTitle: "Vos données restent",
    dataBody: "Un retour à l'offre gratuite ne supprime ni clients ni soldes.",
  },
  footerNote:
    "Aucune commission sur vos ventes, aucun frais d'installation, aucun engagement de durée. Les prix sont indiqués en dirhams marocains (MAD), hors taxes éventuelles.",
  cancel: {
    confirm:
      "Résilier Jaiza Pro ? Vous gardez l'accès jusqu'à la fin de la période déjà réglée, puis le compte repasse sur l'offre gratuite (30 clients).",
    pending: "Résiliation…",
    action: "Résilier à la fin de la période",
  },
};

export type MerchantSubscriptionMessages = typeof merchantSubscription;
