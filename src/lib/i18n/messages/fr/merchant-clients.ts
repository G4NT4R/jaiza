/** Merchant — clients list, client detail and balance adjustment form. */
export const merchantClients = {
  meta: {
    listTitle: "Clients",
    detailTitle: (code: string) => `Client ${code}`,
  },
  list: {
    eyebrow: "Votre fichier clients",
    title: "Clients",
    description:
      "Chaque carte a un code unique. Suivez les soldes, repérez qui est prêt pour une récompense et ouvrez une fiche pour le détail.",
    exportCsv: "Exporter en CSV",
    searchLabel: "Rechercher un code client",
    searchPlaceholder: "Rechercher un code (ex. 7K2M9Q)",
    searchButton: "Chercher",
    clearSearch: "Effacer la recherche",
    totalClients: (count: number) => `${count} client${count > 1 ? "s" : ""}`,
    readyCount: (count: number) =>
      `${count} prêt${count > 1 ? "s" : ""} à récompenser`,
    remainingSeats: (count: number) =>
      `${count} place${count > 1 ? "s" : ""} restante${count > 1 ? "s" : ""}`,
    searchResultsBefore: (count: number) =>
      `${count} résultat${count > 1 ? "s" : ""} pour « `,
    searchResultsAfter: " »",
    emptySearchTitle: "Aucune carte ne correspond.",
    emptyTitle: "Pas encore de client inscrit.",
    emptySearchBody:
      "Vérifiez le code ou essayez les 6 derniers caractères. Les codes ne contiennent ni 0, ni 1, ni L, ni O.",
    emptyBody:
      "Affichez votre QR au comptoir : chaque client qui le scanne apparaît ici dès qu'il crée sa carte.",
    seeAllClients: "Voir tous les clients",
    showQr: "Afficher mon QR",
    table: {
      card: "Carte",
      balance: "Solde",
      visits: "Visites",
      lastVisit: "Dernière visite",
      status: "Statut",
    },
    visitsCount: (count: number) => `${count} visite${count > 1 ? "s" : ""}`,
    rewardReadyShort: "Récompense prête",
    remainingShort: (count: number) => `Encore ${count}`,
    lastVisitNever: "Jamais encore",
    statusReady: "Prête à récompenser",
    statusRemaining: (remaining: number, unit: string) => `Encore ${remaining} ${unit}`,
    statusNew: "Nouveau",
    privacyNote:
      "Confidentiel par conception : les e-mails clients et les données de contact ne sont jamais affichés dans cet espace, ni inclus dans l'export CSV. Celui-ci ne contient que le code, le solde, le nombre de visites et les dates.",
  },
  detail: {
    backToClients: "Tous les clients",
    eyebrow: "Fiche client",
    cardTitle: (code: string) => `Carte ${code}`,
    joinedOn: (date: string) => `Inscrit le ${date}`,
    lastVisitRelative: (relative: string) => `dernière visite ${relative}`,
    noVisitYet: "aucune visite enregistrée pour l'instant",
    scanCard: "Scanner une carte",
    cardViewEyebrow: "Vue côté client",
    infoTitle: "Informations de la carte",
    codeLabel: "Code client",
    balanceLabel: "Solde actuel",
    visitsLabel: "Visites comptées",
    rewardsGivenLabel: "Récompenses remises",
    joinedLabel: "Inscrit le",
    lastVisitLabel: "Dernière visite",
    tierLabel: "Palier de fidélité",
    birthdayLabel: "Anniversaire",
    birthdayNone: "Non renseigné",
    tierNext: (tierName: string, remaining: number) =>
      `Encore ${remaining} visite${remaining > 1 ? "s" : ""} avant ${tierName}`,
    tierTop: "Palier maximal atteint",
    never: "Jamais encore",
    rewardReadyLabel: "Récompense prête :",
    rewardReadyBody: (title: string, cost: number, unit: string) =>
      `« ${title} » (${cost} ${unit}). Le client peut la réclamer au comptoir.`,
    stillNeededPrefix: "Encore",
    stillNeededSuffix: (unit: string, title: string, cost: number, costUnit: string) =>
      `${unit} avant « ${title} » (${cost} ${costUnit}).`,
    noActiveReward:
      "Aucune récompense active : ajoutez-en une pour que ce client ait un palier à atteindre.",
    privacyNote:
      "Aucune donnée de contact n'est affichée ici. Si le client a fourni un e-mail, il est conservé chiffré, uniquement pour retrouver sa carte.",
    adjustTitle: "Corriger le solde",
    adjustBody:
      "Un oubli, une erreur de saisie, un geste commercial ? Corrigez le solde en le justifiant. Le solde ne peut jamais devenir négatif.",
    historyEyebrow: "Historique",
    historyTitle: "Parcours de la carte",
    operationsCount: (count: number) => `${count} opération${count > 1 ? "s" : ""}`,
    historyEmptyTitle: "Aucune visite pour l'instant.",
    historyEmptyBody: "Scannez la carte du client pour enregistrer sa première visite.",
    txCredit: "Visite créditée",
    txRedeem: "Récompense remise",
    txAdjust: "Ajustement",
    actorCashier: "Caissier",
    actorOwner: "Responsable",
    balanceAfter: (value: number) => `solde ${value}`,
    referral: {
      title: "Parrainage",
      eyebrow: "Filleuls et parrain",
      filleulsLabel: "Filleuls parrainés",
      bonusLabel: "Bonus de parrainage crédités",
      referrerLabel: "Parrain",
      referrerNone: "Aucun parrain",
      referrerBonus: (bonus: number, unit: string) =>
        `+${bonus} ${unit} reçu${bonus > 1 ? "s" : ""} à l'inscription`,
      empty: "Aucun filleul pour l'instant.",
      emptyHint: "Partagez le lien de ce client depuis sa carte pour lui attribuer des filleuls.",
      filleulDate: (date: string) => `Inscrit le ${date}`,
      bonusRow: (bonus: number, unit: string) => `+${bonus} ${unit} pour le parrain`,
    },
  },
  adjust: {
    correctionType: "Type de correction",
    add: "Ajouter",
    remove: "Retirer",
    quantity: "Quantité",
    reasonLabel: "Motif",
    reasonHint: "(obligatoire, visible dans l'historique)",
    reasonPlaceholder: "Ex. Visite oubliée le 12, geste commercial…",
    balanceAfterCorrection: "Solde après correction",
    insufficientBalance: "Solde insuffisant",
    pending: "Enregistrement…",
    submit: "Enregistrer l'ajustement",
    hintBefore: "Pour créditer une visite normale, préférez le ",
    hintLink: "scanner",
    hintAfter:
      " : l'ajustement sert à corriger une erreur ou à accorder un geste commercial. Chaque correction est horodatée et conservée dans l'historique.",
  },
};

export type MerchantClientsMessages = typeof merchantClients;
