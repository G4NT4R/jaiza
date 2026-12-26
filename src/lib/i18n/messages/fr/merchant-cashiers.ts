/** Merchant — cashier devices page and manager. */
export const merchantCashiers = {
  meta: {
    title: "Caissiers",
  },
  header: {
    eyebrow: "Équipe & compte",
    title: "Caissiers",
    description:
      "Donnez au comptoir un accès limité au scanner. Chaque appareil s'active avec un lien à usage unique, et se révoque d'un clic.",
  },
  flash: {
    revoked:
      "Appareil révoqué. Son accès est coupé immédiatement ; les soldes de vos clients n'ont pas bougé.",
  },
  status: {
    active: "Actif",
    pending: "En attente",
    revoked: "Révoqué",
  },
  errors: {
    createFallback: "Caissier créé.",
    createFailed: "Le caissier n'a pas pu être créé.",
    createNetwork: "Le caissier n'a pas pu être créé. Vérifiez votre connexion et réessayez.",
    regenerateFallback: "Nouveau lien généré.",
    regenerateFailed: "Le lien n'a pas pu être régénéré.",
    regenerateNetwork: "Le lien n'a pas pu être régénéré. Vérifiez votre connexion et réessayez.",
  },
  claim: {
    eyebrow: "Lien à usage unique",
    heading: (deviceName: string) => `Activez « ${deviceName} » maintenant`,
    description:
      "Ouvrez ce lien sur le téléphone ou la tablette du comptoir. Il est valable 15 minutes et ne s'affiche qu'une seule fois — copiez-le tout de suite.",
    hide: "Masquer",
    copied: "Copié !",
    copy: "Copier le lien",
    open: "Ouvrir",
  },
  create: {
    title: "Ajouter un caissier",
    devicesOnPlan: (count: number, limit: string | number) =>
      `${count} appareil${count > 1 ? "s" : ""} sur ${limit}`,
    description:
      "Un caissier, c'est un téléphone ou une tablette dédié au comptoir. Il ne voit ni les statistiques, ni la liste des clients, ni les réglages : juste le scanner.",
    capTitle: "Limite de l'offre gratuite atteinte.",
    capBody: (limit: number) => `${limit} appareils actifs au maximum. Révoquez-en un ou`,
    capCta: "passez à Jaiza Pro",
    nameLabel: "Nom de l'appareil",
    namePlaceholder: "Ex. Comptoir 1, Téléphone caisse…",
    nameHint: "Vous le reconnaîtrez dans l'historique des opérations.",
    creating: "Création…",
    submit: "Créer le lien d'accès",
  },
  empty: {
    title: "Aucun caissier pour l'instant.",
    description:
      "Créez un premier appareil, ouvrez son lien sur le téléphone du comptoir, et votre équipe pourra scanner les cartes sans accéder au reste de Jaiza.",
  },
  row: {
    lastActivity: (relative: string) => `Dernière activité ${relative} · `,
    neverUsed: "Pas encore utilisé · ",
    activatedOn: (date: string) => `activé le ${date}`,
    claimValidUntil: (date: string) => `Lien valable jusqu'à ${date}`,
    claimExpired: "Lien expiré — régénérez-en un nouveau.",
    revokedMeta: (date: string) => `Révoqué · créé le ${date}`,
    newLink: "Nouveau lien",
    regenerateLink: "Régénérer le lien",
    revokeConfirm: (deviceName: string) =>
      `Révoquer « ${deviceName} » ? L'appareil perdra l'accès immédiatement et devra recevoir un nouveau lien pour se reconnecter.`,
    revoke: "Révoquer",
  },
  notes: {
    onlyCan: {
      intro: "Un caissier ne peut que ",
      search: "chercher une carte",
      sep: ", ",
      add: "ajouter une visite",
      and: " et ",
      redeem: "remettre une récompense",
      outro: ". Il ne voit ni les réglages, ni les statistiques.",
    },
    signedByCashier:
      "Les opérations qu'il enregistre sont signées « Caissier » dans l'historique du client, pour que vous sachiez toujours d'où vient un mouvement.",
    revokeAdvice:
      "En cas de doute (départ, téléphone perdu), révoquez l'appareil : son accès est coupé immédiatement, sans toucher aux soldes de vos clients.",
    freePlan: (limit: number) =>
      `Offre gratuite : ${limit} appareils actifs. Les appareils révoqués ne comptent pas dans la limite.`,
  },
};

export type MerchantCashiersMessages = typeof merchantCashiers;
