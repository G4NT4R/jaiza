/** Merchant — rewards list and reward editor. */
export const merchantRewards = {
  meta: {
    title: "Récompenses",
  },
  eyebrow: "Le programme",
  title: "Récompenses",
  description: (unit: string) =>
    `Les paliers que vos clients peuvent atteindre avec leurs ${unit}. Ajoutez, ajustez ou mettez en pause : la carte de vos clients suit dans la seconde.`,
  summary: (active: number, total: number) =>
    `récompense${active > 1 ? "s" : ""} active${active > 1 ? "s" : ""} sur ${total}. Les changements s'appliquent immédiatement aux cartes.`,
  add: "Ajouter une récompense",
  addFirst: "Ajouter une première récompense",
  empty: {
    title: "Aucune récompense pour l'instant.",
    description:
      "Une carte de fidélité sans récompense, c'est un carnet sans promesse. Ajoutez un premier palier — un café offert, une retouche, une remise — et vos clients sauront pourquoi ils reviennent.",
  },
  badge: {
    active: "Active",
    paused: "En pause",
  },
  actions: {
    edit: "Modifier",
    pause: "Mettre en pause",
    reactivate: "Réactiver",
    delete: "Supprimer",
  },
  confirmDelete: (title: string) =>
    `Supprimer définitivement « ${title} » ? L'historique des remises déjà effectuées est conservé.`,
  deleteAria: (title: string) => `Supprimer ${title}`,
  affordable: (count: number) =>
    `${count} client${count > 1 ? "s ont" : " a"} déjà le solde pour la réclamer.`,
  noAffordable: "Aucun client n'a encore atteint ce palier.",
  tip: "Astuce : le coût de la première récompense est aussi la cible affichée sur la carte (« Encore 3 tampons avant Café offert »). Gardez vos paliers dans l'ordre croissant pour une lecture limpide.",
  form: {
    editEyebrow: "Modifier",
    newEyebrow: "Nouvelle",
    editTitle: "Modifier la récompense",
    newTitle: "Ajouter une récompense",
    closeLabel: "Fermer le formulaire",
    titleLabel: "Nom de la récompense",
    titlePlaceholder: "Ex. Café offert",
    titleHint: "Ce que le client voit sur sa carte et au comptoir.",
    costLabel: "Coût",
    descriptionLabel: "Description",
    optional: "(facultatif)",
    descriptionPlaceholder: "Ex. Un espresso ou un allongé au choix.",
    activeAria: "Récompense active",
    activeLabel: "Récompense active",
    activeDescription: "Visible sur les cartes et proposée au comptoir.",
    pausedDescription: "En pause : masquée des cartes, l'historique est conservé.",
    saving: "Enregistrement…",
    saveEdit: "Enregistrer les modifications",
    saveNew: "Ajouter la récompense",
    cancel: "Annuler",
    savedFallback: "Récompense enregistrée.",
  },
};

export type MerchantRewardsMessages = typeof merchantRewards;
