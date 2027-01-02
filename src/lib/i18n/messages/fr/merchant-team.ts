/** Merchant - team & roles page. */
export const merchantTeam = {
  meta: {
    title: "Équipe",
  },
  header: {
    eyebrow: "Accès & rôles",
    title: "Équipe",
    description:
      "Ajoutez des gérants et des caissiers, et limitez chaque membre à un point de vente si besoin.",
  },
  roles: {
    owner: "Propriétaire",
    manager: "Gérant",
    cashier: "Caissier",
  },
  roleHints: {
    owner: "Accès complet : points de vente, équipe, journal d'activité et abonnement.",
    manager: "Pilotage du programme, des clients et du terminal. Pas d'accès à l'équipe ni à l'abonnement.",
    cashier: "Accès au terminal de caisse du point de vente assigné uniquement.",
  },
  allLocations: "Tous les points de vente",
  scopeLocation: "Point de vente",
  create: {
    title: "Ajouter un membre",
    description: "Le membre se connecte avec cette adresse e-mail et le mot de passe choisi.",
    name: "Nom complet",
    email: "E-mail de connexion",
    password: "Mot de passe temporaire",
    passwordHint: "8 caractères minimum, avec une lettre et un chiffre.",
    role: "Rôle",
    location: "Point de vente",
    locationAll: "Tous les points de vente",
    submit: "Ajouter le membre",
    pending: "Ajout.",
  },
  listLabel: "Membres de l'équipe",
  you: "Vous",
  since: "Depuis le",
  update: "Mettre à jour",
  updating: "Mise à jour.",
  remove: "Retirer",
  removeConfirm: "Retirer ce membre ? Son accès sera supprimé immédiatement.",
  flash: {
    removed: "Membre retiré de l'équipe.",
  },
  ownerLocked: "Le propriétaire ne peut pas être retiré ni rétrogradé.",
  empty: "Aucun membre pour l'instant.",
};

export type MerchantTeamMessages = typeof merchantTeam;
