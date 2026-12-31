/** Public join page and form. */
export const join = {
  meta: {
    notFound: "Programme introuvable",
    title: (merchantName: string) => `Carte de fidélité · ${merchantName}`,
    descriptionFallback: (merchantName: string) =>
      `Rejoignez le programme de fidélité de ${merchantName} : chaque visite a sa récompense.`,
  },
  header: {
    poweredByBefore: "Propulsé par ",
    poweredByBrand: "Jaiza",
  },
  hero: {
    eyebrow: "Programme de fidélité",
    defaultTagline: "Chaque visite a sa récompense.",
    cta: "Obtenir ma carte",
    stampsSummary: (amount: number, unit: string, goal: number) =>
      `${amount} ${unit} par visite · ${goal} cases`,
    pointsSummary: (amount: number) => `${amount} points par visite`,
  },
  card: {
    eyebrow: "Votre carte",
    stampsTitle: "Un tampon à chaque passage.",
    pointsTitle: "Des points à chaque passage.",
    stampsBody: (amount: number, unit: string) =>
      `À chaque visite, votre carte gagne ${amount} ${unit}. Une fois les cases pleines, votre récompense vous attend au comptoir.`,
    pointsBody: (amount: number) =>
      `À chaque visite, votre carte gagne ${amount} points. Dès que vous avez assez de points, échangez-les contre une récompense au comptoir.`,
    rewardFallback: "votre récompense",
    cases: (goal: number) => `${goal} cases`,
    sample: (goal: number) => `Exemple de progression : 3 visites sur ${goal}.`,
  },
  steps: {
    eyebrow: "Comment ça marche",
    items: [
      {
        title: "1. Créez votre carte ici",
        body: () =>
          "Elle reste dans ce téléphone, accessible par un simple lien. Pas d'application à installer.",
      },
      {
        title: "2. Présentez votre QR au comptoir",
        body: (unit: string) =>
          `Le personnel le scanne en une seconde et ajoute ${unit} à votre carte.`,
      },
      {
        title: "3. Profitez de votre récompense",
        body: () =>
          "Dès que votre solde atteint le palier, la récompense se débloque et se retire au comptoir.",
      },
    ],
  },
  rewards: {
    eyebrow: "Les récompenses",
    title: "Ce qui vous attend.",
    empty: "Les premières récompenses arrivent bientôt. Votre carte est déjà valable.",
    firstBadge: "Le plus accessible",
    meta: (cost: number, unit: string, visits: number) =>
      `${cost} ${unit} · soit ~${visits} ${visits > 1 ? "visites" : "visite"}`,
  },
  rules: {
    eyebrow: "Les avantages",
    title: "Vos petits plus.",
    welcome: (amount: number, unit: string) =>
      `+${amount} ${unit} offert${amount > 1 ? "s" : ""} dès l'inscription`,
    birthday: (amount: number, unit: string) =>
      `+${amount} ${unit} le jour de votre anniversaire`,
    happyHour: (days: string, start: string, end: string) =>
      `×2 ${days}, de ${start} à ${end}`,
    tierSilver: (visits: number, bonus: number, unit: string) =>
      bonus > 0
        ? `Palier Argent dès ${visits} visites : +${bonus} ${unit} par visite`
        : `Palier Argent dès ${visits} visites`,
    tierGold: (visits: number, bonus: number, unit: string) =>
      bonus > 0
        ? `Palier Or dès ${visits} visites : +${bonus} ${unit} par visite`
        : `Palier Or dès ${visits} visites`,
    referral: (referrerBonus: number, referrerUnit: string, refereeBonus: number, refereeUnit: string) => {
      if (referrerBonus > 0 && refereeBonus > 0) {
        return `Parrainage : +${referrerBonus} ${referrerUnit} au parrain, +${refereeBonus} ${refereeUnit} au filleul à la première visite du filleul`;
      }
      if (referrerBonus > 0) return `Parrainage : +${referrerBonus} ${referrerUnit} au parrain à la première visite du filleul`;
      return `Parrainage : +${refereeBonus} ${refereeUnit} au filleul à sa première visite`;
    },
  },
  aside: {
    note: "Moins de 30 secondes · aucun mot de passe à retenir",
  },
  footer: {
    conditions: "Conditions",
    privacy: "Confidentialité",
    note: "Vos e-mails sont chiffrés et ne s'affichent jamais côté commerce.",
  },
  form: {
    heading: "Obtenez votre carte",
    intro: "Elle s'affiche tout de suite sur ce téléphone. Gardez cette page en favori.",
    fullTitle: "Ce programme est complet pour le moment.",
    fullBody: (merchantName: string) =>
      `${merchantName} a atteint la limite de clients de son offre gratuite. Revenez bientôt, ou demandez-leur de passer à Jaiza Pro.`,
    honeypotLabel: "Site web",
    emailLabel: "E-mail",
    optional: "(facultatif)",
    emailPlaceholder: "vous@exemple.ma",
    emailHint:
      "Pour retrouver votre carte sur un autre téléphone. Votre e-mail est chiffré et n'est jamais affiché au commerce.",
    firstNameLabel: "Prénom",
    firstNamePlaceholder: "Amina",
    firstNameHint: "Pour personnaliser les messages de votre programme.",
    birthdayLabel: "Anniversaire",
    birthdayHint:
      "Pour recevoir un petit bonus le jour de votre anniversaire. Le jour et le mois suffisent.",
    birthdayMonthLabel: "Mois",
    birthdayDayLabel: "Jour",
    birthdayMonthPlaceholder: "Mois",
    birthdayDayPlaceholder: "Jour",
    consentsLegend: "Consentements",
    termsBefore: "J'accepte les ",
    termsLink: "conditions d'utilisation",
    termsAfter: (merchantName: string) =>
      ` du programme de fidélité de ${merchantName}.`,
    privacyBefore:
      "Je consens au traitement de mes données (carte, visites, e-mail si fourni) selon la ",
    privacyLink: "politique de confidentialité",
    privacyAfter: ".",
    marketingBefore: (merchantName: string) =>
      `J'accepte de recevoir les offres de ${merchantName} `,
    marketingOptional: "(facultatif — aucun e-mail n'est envoyé dans la démo)",
    marketingAfter: ".",
    pending: "Création de votre carte…",
    primary: "Obtenir ma carte",
    primaryFull: "Programme complet",
    existing:
      "Vous avez déjà une carte ? Utilisez le même e-mail : on vous la retrouve. Sans e-mail, aucune donnée de contact n'est demandée — votre carte reste sur ce téléphone.",
    visitEquals: (amount: number, unit: string) => `1 visite = ${amount} ${unit}`,
    cardTypeStamps: "carte à tampons",
    cardTypePoints: "carte à points",
    referralInvite: (code: string, bonus: number, unit: string) =>
      bonus > 0
        ? `Vous avez été invité·e par ${code} : +${bonus} ${unit} offert${bonus > 1 ? "s" : ""} à votre première visite.`
        : `Vous avez été invité·e par ${code}.`,
    referralInviteNote:
      "Le bonus de parrainage est ajouté automatiquement à votre carte après votre première visite au comptoir.",
  },
};

export type JoinMessages = typeof join;
