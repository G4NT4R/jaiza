/** Onboarding page and live-preview form. */
export const onboarding = {
  meta: {
    title: "Configurer mon programme",
  },
  page: {
    signedInAs: "Connecté en tant que",
  },
  defaults: {
    locationName: "Comptoir principal",
    rewardTitle: "Boisson offerte",
  },
  form: {
    eyebrow: (firstName: string) => `Bienvenue ${firstName}`,
    title: "Posons votre programme de fidélité.",
    body:
      "Trois minutes suffisent. Vous pourrez tout modifier ensuite depuis votre espace : les récompenses, le rythme, la couleur de la carte.",
    store: {
      title: "Votre commerce",
      nameLabel: "Nom du commerce",
      namePlaceholder: "Ex. Café Zellige",
      nameHint: "C'est le nom que verront vos clients sur leur carte.",
      categoryLabel: "Catégorie",
      cityLabel: "Ville",
      locationLabel: "Nom du point de vente",
      locationPlaceholder: "Ex. Café Zellige — Gauthier",
      locationHint: "Utile si vous avez plusieurs comptoirs. Un seul est proposé dans la démo.",
    },
    program: {
      title: "Votre programme",
      modeLabel: "Mode de fidélité",
      stampsTitle: "Tampons",
      stampsBody: "Un tampon par visite, une carte à 8 cases. Simple et visuel.",
      pointsTitle: "Points",
      pointsBody:
        "Un nombre de points libre par visite (ex. 10 points), des récompenses à 100, 250…",
      creditStampsLabel: "Tampons par visite",
      creditPointsLabel: "Points par visite",
      creditStampsHint: "1 est le plus courant.",
      creditPointsHint: "Ex. 10 points par passage.",
      stampGoalLabel: "Cases sur la carte",
      casesOption: (count: number) => `${count} cases`,
      stampGoalHint: "Le nombre de tampons dessinés sur la carte.",
      rewardTitleLabel: "Première récompense",
      rewardTitlePlaceholder: "Ex. Café offert",
      rewardCostLabel: "Coût de la récompense",
      rewardCostStamps: "tampons",
      rewardCostPoints: "points",
      rewardCostHint: "Vous pourrez ajouter d'autres paliers ensuite.",
    },
    card: {
      title: "Votre carte",
      colorLabel: "Couleur de la carte",
      presetAria: (name: string) => `Couleur ${name}`,
      customColorAria: "Couleur personnalisée",
      contrastError:
        "Cette teinte manque de contraste avec le texte blanc. Choisissez une couleur plus foncée.",
      colorHint:
        "Le texte de la carte reste blanc : la couleur doit être assez foncée (contraste 4,5:1).",
      taglineLabel: "Phrase d'accueil",
      optional: "(facultatif)",
      taglinePlaceholder: "Le café qui vous connaît.",
      taglineSuggestions: [
        "Le café qui vous connaît.",
        "Votre pause préférée, à deux pas.",
        "Les bons produits, près de chez vous.",
      ],
    },
    submitPending: "Création du programme…",
    submit: "Créer mon programme",
    note: "Gratuit jusqu'à 30 clients. Aucune carte bancaire demandée.",
  },
  preview: {
    eyebrow: "Aperçu en direct",
    merchantFallback: "Votre commerce",
    rewardFallback: "Votre récompense",
    listTitle: "Ce que vos clients verront",
    itemCard: "Une carte web à leur nom, à garder en favori — sans application à installer.",
    itemQrStamps: "Un QR personnel à présenter au comptoir pour ajouter un tampon.",
    itemQrPoints: "Un QR personnel à présenter au comptoir pour ajouter des points.",
    itemProgress: (rewardTitle: string) =>
      `La progression vers « ${rewardTitle} » visible à chaque visite.`,
  },
};

export type OnboardingMessages = typeof onboarding;
