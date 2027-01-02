/** Merchant - locations (points of sale) page. */
export const merchantLocations = {
  meta: {
    title: "Points de vente",
  },
  header: {
    eyebrow: "Réseau",
    title: "Points de vente",
    description:
      "Chaque point de vente a son propre QR, ses clients et ses statistiques. Changez de point de vente depuis la barre latérale.",
  },
  stats: {
    clients: "Clients",
    visits30d: "Visites (30 j)",
    rewards30d: "Récompenses (30 j)",
    devices: "Terminaux actifs",
    members: "Membres assignés",
  },
  listLabel: "Vos points de vente",
  activeBadge: "Point de vente actif",
  current: "Vous consultez ce point de vente",
  publicPage: "Page d'inscription",
  openPage: "Ouvrir",
  ownerOnly:
    "Seul le propriétaire peut créer ou modifier un point de vente. Vous pouvez consulter les statistiques de vos points de vente.",
  create: {
    title: "Nouveau point de vente",
    description:
      "Le programme de fidélité et les récompenses du point de vente actif sont copiés pour démarrer tout de suite.",
    name: "Nom du point de vente",
    namePlaceholder: "Café Zellige - Anfa",
    address: "Adresse",
    addressPlaceholder: "12 rue Jean Jaurès, Casablanca",
    timezone: "Fuseau horaire",
    submit: "Créer le point de vente",
    pending: "Création.",
  },
  edit: {
    title: "Modifier",
    name: "Nom",
    address: "Adresse",
    timezone: "Fuseau horaire",
    submit: "Enregistrer",
    pending: "Enregistrement.",
    cancel: "Annuler",
  },
};

export type MerchantLocationsMessages = typeof merchantLocations;
