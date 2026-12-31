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
  rules: {
    eyebrow: "Vos règles",
    title: "Les règles affichées aux clients",
    description:
      "Un récapitulatif clair de ce que votre programme offre aujourd'hui : bonus, heure heureuse et paliers.",
    active: "Actif",
    inactive: "Désactivé",
    welcome: {
      title: "Bonus de bienvenue",
      body: (amount: number, unit: string) =>
        `+${amount} ${unit} offert${amount > 1 ? "s" : ""} dès la création de la carte.`,
      off: "Aucun bonus à l'inscription.",
    },
    birthday: {
      title: "Tampon d'anniversaire",
      body: (amount: number, unit: string) =>
        `+${amount} ${unit} offert${amount > 1 ? "s" : ""} une fois par an le jour de l'anniversaire.`,
      off: "Anniversaire non activé.",
    },
    happyHour: {
      title: "Heure heureuse ×2",
      body: (days: string, start: string, end: string) =>
        `×2 sur la visite (${days}, de ${start} à ${end}).`,
      off: "Heure heureuse désactivée.",
    },
    tiers: {
      title: "Paliers de fidélité",
      bronze: "Bronze : dès la première visite.",
      silver: (visits: number, bonus: number, unit: string) =>
        bonus > 0
          ? `Argent : dès ${visits} visites, +${bonus} ${unit} par visite.`
          : `Argent : dès ${visits} visites.`,
      gold: (visits: number, bonus: number, unit: string) =>
        bonus > 0
          ? `Or : dès ${visits} visites, +${bonus} ${unit} par visite.`
          : `Or : dès ${visits} visites.`,
    },
    referral: {
      title: "Parrainage",
      body: (referrerBonus: number, referrerUnit: string, refereeBonus: number, refereeUnit: string) => {
        if (referrerBonus > 0 && refereeBonus > 0) {
          return `+${referrerBonus} ${referrerUnit} au parrain, +${refereeBonus} ${refereeUnit} au filleul à la première visite du filleul.`;
        }
        if (referrerBonus > 0) {
          return `+${referrerBonus} ${referrerUnit} au parrain à la première visite du filleul.`;
        }
        return `+${refereeBonus} ${refereeUnit} au filleul à sa première visite.`;
      },
      cap: (cap: number) =>
        `Plafond : ${cap} filleul${cap > 1 ? "s" : ""} récompensé${cap > 1 ? "s" : ""} par parrain.`,
      off: "Parrainage désactivé.",
    },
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
    bonuses: {
      title: "Bonus de bienvenue et d'anniversaire",
      description:
        "Deux attentions simples pour donner envie de revenir : un cadeau à l'inscription et un bonus le jour de l'anniversaire.",
      welcomeLabel: "Bonus de bienvenue",
      welcomeHint: "Ajouté à la création de la carte (0 = désactivé).",
      birthdayLabel: "Tampon d'anniversaire",
      birthdayHint: "Ajouté une fois par an le jour de l'anniversaire (0 = désactivé).",
      hint: "Le client peut renseigner le jour et le mois de son anniversaire sur la page d'inscription.",
    },
    happyHour: {
      title: "Heure heureuse ×2",
      description: "Pendant la plage horaire choisie, chaque visite compte double.",
      toggle: "Activer l'heure heureuse ×2",
      daysLabel: "Jours",
      startLabel: "Heure de début",
      endLabel: "Heure de fin",
      hint: "Horaires calculés dans le fuseau horaire du point de vente. Une plage qui dépasse minuit est gérée.",
      daysError: "Choisissez au moins un jour.",
      timeError: "Choisissez une heure de début et une heure de fin différentes.",
    },
    tiers: {
      title: "Paliers Bronze, Argent et Or",
      description:
        "Chaque client progresse avec ses visites cumulées. Un palier atteint ajoute automatiquement son bonus à chaque visite suivante.",
      silverAt: "Visites pour Argent",
      goldAt: "Visites pour Or",
      silverBonus: "Bonus Argent par visite",
      goldBonus: "Bonus Or par visite",
      unitSuffix: (unit: string) => `${unit} / visite`,
      hint: "Le palier se base sur le nombre de visites comptées ; le bonus s'applique dès la visite suivante.",
      orderError: "Le seuil Or doit être supérieur au seuil Argent.",
    },
    referral: {
      title: "Parrainage",
      description:
        "Chaque client dispose d'un lien à partager. Quand un filleul crée sa carte avec ce lien puis effectue sa première visite au comptoir, le parrain et le filleul reçoivent un bonus.",
      toggle: "Activer le parrainage",
      referrerLabel: "Bonus parrain",
      referrerHint: "Versé au client qui partage son lien, à la première visite du filleul (0 = aucun bonus).",
      refereeLabel: "Bonus filleul",
      refereeHint: "Versé au nouveau client à sa première visite (0 = aucun bonus).",
      capLabel: "Plafond de filleuls récompensés par parrain",
      capHint:
        "0 = illimité. Seuls les filleuls venus (première visite) comptent ; au-delà du plafond, le lien ne déclenche plus de bonus.",
      hint: "Un seul bonus par filleul, jamais d'auto-parrainage, bonus crédités à la première visite au comptoir, et code actif uniquement tant que cette option est activée.",
      errorAtLeastOne: "Renseignez au moins un bonus (parrain ou filleul) supérieur à 0.",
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
