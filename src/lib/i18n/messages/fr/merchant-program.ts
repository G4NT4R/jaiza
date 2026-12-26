/** Merchant — programme rules page and form. */
export const merchantProgram = {
  meta: {
    title: "Règles du programme",
  },
  eyebrow: "Le programme",
  title: "Règles du programme",
  description:
    "Le rythme de votre carte, ce que rapporte une visite, et comment vos clients progressent vers leur récompense.",
  live: {
    eyebrow: "En direct",
    title: "Ce que vit votre client",
    visit: "Une visite",
    cardType: "Type de carte",
    cardTypes: {
      stamps: (goal: number) => `Tampons · ${goal} cases`,
      points: "Points",
    },
    firstReward: "Première récompense",
    visits: (count: number) => ` · ~${count} visite${count > 1 ? "s" : ""}`,
    noActive: "Aucune active",
    minPurchase: "Achat minimum",
    none: "Aucun",
    viewCard: "Voir la carte côté client",
  },
  tips: {
    title: "Bon à savoir",
    rewards:
      "Les paliers de récompense se gèrent dans l'onglet « Récompenses ». Le coût le plus bas sert de cible sur la carte.",
    rhythm:
      "Modifier le rythme ne touche pas aux soldes déjà cumulés : seules les prochaines visites appliquent le nouveau montant.",
    mode: "Le mode choisi se verrouille dès le premier client inscrit, pour ne jamais mélanger deux unités sur une même carte.",
  },
  form: {
    mode: {
      title: "Mode de fidélité",
      description: "Tampons pour une carte visuelle, points pour un solde libre.",
      locked: "Verrouillé",
      groupLabel: "Mode de fidélité",
      lockedNote: (count: number) =>
        `Le mode est verrouillé car ${count} client${count > 1 ? "s ont" : " a"} déjà un solde. Mélanger tampons et points fausserait les cartes. Vous pouvez toujours régler le rythme et les récompenses.`,
      stamps: {
        title: "Tampons",
        description: (goal: number) => `Une carte à ${goal} cases : chaque visite remplit des cases.`,
      },
      points: {
        title: "Points",
        description: "Un solde en points, des récompenses à 100, 250, 500…",
      },
    },
    rhythm: {
      title: "Rythme des visites",
      description: "Ce que le comptoir ajoute à chaque passage et la façon dont la carte se dessine.",
      creditStamps: "Tampons ajoutés par visite",
      creditPoints: "Points ajoutés par visite",
      creditStampsHint: "Ex. 2 lors d'une opération « double tampon ».",
      creditPointsHint: "Ex. 10 points par visite : le compteur grimpe vite.",
      goalLabel: "Cases dessinées sur la carte :",
      cases: (count: number) => `${count} cases`,
      goalStampsHint: (goal: number) =>
        `La grille montre ${goal} cases, même si une récompense coûte plus cher.`,
      goalPointsHint: "La grille sert d'aperçu ; en mode points, le solde s'affiche en grand.",
      minPurchaseLabel: "Montant d'achat minimum",
      minPurchaseHint:
        "Affiché à titre indicatif au comptoir (0 = aucun minimum). Le personnel reste juge de l'application.",
    },
    optional: "(facultatif)",
    email: {
      title: "Proposer la saisie de l'e-mail",
      description:
        "Facultative pour le client. Elle sert uniquement à retrouver sa carte sur un autre téléphone : chiffrée (AES-256-GCM), jamais affichée dans votre espace ni exportée.",
    },
    saving: "Enregistrement…",
    save: "Enregistrer les règles",
    currentSummary: (credit: number, unit: string, count: number) =>
      `Actuellement : 1 visite = +${credit} ${unit} · ${count} client${count > 1 ? "s" : ""} inscrit${count > 1 ? "s" : ""}.`,
    modeSwitchNote: (modeName: string) =>
      `Le mode « ${modeName} » s'appliquera après enregistrement (possible tant qu'aucun client n'a de solde).`,
  },
};

export type MerchantProgramMessages = typeof merchantProgram;
