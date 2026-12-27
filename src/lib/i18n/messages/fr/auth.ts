/** Auth layout, metadata and login / signup / forgot / reset forms. */
export const auth = {
  meta: {
    login: {
      title: "Connexion",
      description: "Connectez-vous à votre espace commerçant Jaiza.",
    },
    signup: {
      title: "Créer mon programme",
      description:
        "Créez votre programme de fidélité Jaiza en cinq minutes. Gratuit jusqu'à 30 clients.",
    },
    forgot: {
      title: "Mot de passe oublié",
      description: "Recevez un lien pour réinitialiser votre mot de passe Jaiza.",
    },
    reset: {
      title: "Nouveau mot de passe",
      description: "Choisissez un nouveau mot de passe pour votre compte Jaiza.",
    },
  },
  layout: {
    brandTitleBefore: "Chaque visite a sa ",
    brandTitleHighlight: "récompense.",
    brandBody:
      "Votre carte de fidélité tient dans le téléphone de vos clients. Un QR au comptoir, un tampon par visite, et une récompense qui donne envie de revenir.",
    card: {
      initials: "CZ",
      merchant: "Café Zellige",
      meta: "Casablanca · 8 tampons",
      progress: "5 tampons sur 8 — plus que 3 avant le café offert.",
    },
    note: "Projet portfolio · démonstration. Paiements et e-mails simulés.",
    backHome: "Retour à l'accueil",
    footer: {
      conditions: "Conditions",
      privacy: "Confidentialité",
      notice: "Mentions légales",
    },
  },
  password: {
    label: "Mot de passe",
    show: "Afficher le mot de passe",
    hide: "Masquer le mot de passe",
  },
  login: {
    eyebrow: "Espace commerçant",
    title: "Ravi de vous revoir.",
    body: "Connectez-vous pour retrouver vos clients, vos récompenses et votre scanner.",
    demoMissingBefore:
      "Le compte de démonstration n'est pas encore initialisé. Lancez ",
    demoMissingAfter: " puis réessayez.",
    demo: "Essayer la démo sans compte",
    demoPending: "Ouverture de la démo…",
    divider: "ou avec votre e-mail",
    emailLabel: "E-mail",
    emailPlaceholder: "vous@votre-commerce.ma",
    forgot: "Mot de passe oublié ?",
    submit: "Se connecter",
    pending: "Connexion…",
    noProgram: "Pas encore de programme ?",
    createProgram: "Créer mon programme",
    demoBoxPrefix: "Démo : ",
  },
  signup: {
    eyebrow: "Nouveau programme",
    title: "Ouvrez votre comptoir à la fidélité.",
    body:
      "Gratuit jusqu'à 30 clients. Pas de carte bancaire, pas d'engagement. Vous configurez tout à l'étape suivante.",
    nameLabel: "Votre nom",
    namePlaceholder: "Yassine El Amrani",
    emailLabel: "E-mail professionnel",
    emailPlaceholder: "vous@votre-commerce.ma",
    passwordHint: "8 caractères minimum, avec au moins une lettre et un chiffre.",
    submit: "Créer mon compte",
    pending: "Création du compte…",
    legalBefore: "En créant un compte, vous acceptez les ",
    legalTerms: "conditions d'utilisation",
    legalMiddle: " et la ",
    legalPrivacy: "politique de confidentialité",
    legalAfter: ".",
    already: "Déjà un compte ?",
    login: "Se connecter",
  },
  forgot: {
    title: "Mot de passe oublié ?",
    body:
      "Entrez votre e-mail : nous vous envoyons un lien pour choisir un nouveau mot de passe.",
    openReset: "Ouvrir le lien de réinitialisation",
    emailLabel: "E-mail",
    emailPlaceholder: "vous@votre-commerce.ma",
    submit: "Envoyer le lien",
    pending: "Envoi…",
    back: "Retour à la connexion",
  },
  reset: {
    title: "Nouveau mot de passe",
    body: "Choisissez un mot de passe solide. Vos autres appareils seront déconnectés.",
    passwordHint: "8 caractères minimum, avec au moins une lettre et un chiffre.",
    confirmLabel: "Confirmer le mot de passe",
    submit: "Changer mon mot de passe",
    pending: "Enregistrement…",
    requestNew: "Demander un nouveau lien",
  },
};

export type AuthMessages = typeof auth;
