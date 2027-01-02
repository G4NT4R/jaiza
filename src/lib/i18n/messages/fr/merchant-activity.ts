/** Merchant - team activity & audit journal page. */
export const merchantActivity = {
  meta: {
    title: "Journal d'activité",
  },
  header: {
    eyebrow: "Traçabilité",
    title: "Journal d'activité",
    description:
      "Toutes les actions de l'équipe sur vos points de vente, horodatées et signées.",
  },
  filters: {
    label: "Filtrer par point de vente",
    all: "Tous les points de vente",
    apply: "Afficher",
  },
  table: {
    actor: "Membre",
    action: "Action",
    location: "Point de vente",
    date: "Date",
    details: "Détail",
  },
  emptyTitle: "Aucune activité pour l'instant",
  emptyBody:
    "Les créations, modifications, suppressions et opérations de caisse apparaîtront ici.",
  merchantWide: "Tout le commerce",
  count: (n: number) => `${n} événement${n > 1 ? "s" : ""}`,
  note: "Le journal conserve les 200 dernières actions de votre commerce.",
};

export type MerchantActivityMessages = typeof merchantActivity;
