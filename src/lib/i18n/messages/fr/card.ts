/** Loyalty card component (shared) and public web card page. */
export const card = {
  loyaltyCard: {
    defaultSubtitle: "Carte de fidélité",
    mode: {
      stamps: "Tampons",
      points: "Points",
    },
    progressLabel: "Votre progression",
    balanceLabel: "Votre solde",
    visitStamps: (amount: number, unit: string) => `1 visite = ${amount} ${unit}`,
    casesLine: (filled: number, goal: number, overflow: number) =>
      `${filled} / ${goal} cases${overflow > 0 ? ` · +${overflow}` : ""}`,
    visitPoints: (amount: number) => `1 visite = +${amount} points`,
    progressAria: "Progression vers la prochaine récompense",
    pointsShort: "pts",
    rewardReadyPrefix: "Récompense prête :",
    rewardReadyBody: (title: string) => `${title}. Elle vous attend au comptoir.`,
    remainingBefore: "Plus que ",
    remainingAfter: (title: string) => ` avant « ${title} ».`,
    noRewards: "Les récompenses de ce programme arrivent bientôt.",
    codeLabel: "Code client",
    memberSince: (date: string) => `Membre depuis le ${date}`,
    presentAtCounter: "Présentez cette carte au comptoir",
    stampGridAria: (count: number, unit: string, cells: number) => `${count} ${unit} sur ${cells}`,
  },
  page: {
    meta: {
      notFound: "Carte introuvable",
      title: (merchantName: string) => `Ma carte · ${merchantName}`,
      description: (merchantName: string, balance: number, unit: string) =>
        `Votre carte de fidélité ${merchantName} : ${balance} ${unit}.`,
    },
    newBanner: {
      title: "Bienvenue ! Votre carte est prête.",
      body: "Gardez cette page en favori (ou ajoutez-la à votre écran d'accueil) : elle vous suit à chaque visite.",
    },
    returningBanner: {
      title: "Nous avons retrouvé votre carte.",
      body: "Votre solde et votre historique sont intacts. À très vite au comptoir.",
    },
    eyebrow: "Votre carte de fidélité",
    how: {
      eyebrow: "À chaque visite",
      stamps: (amount: number, unit: string) =>
        `Le personnel scanne votre QR et ajoute ${amount} ${unit}.`,
      points: (amount: number) => `Le personnel scanne votre QR et ajoute ${amount} points.`,
      ready: (title: string) =>
        `Vous avez assez pour « ${title} » : demandez-le au comptoir, il sera retiré de votre carte.`,
      remaining: (remaining: number, unit: string, title: string) =>
        `Encore ${remaining} ${unit} avant « ${title} ».`,
      noRewards: "Les récompenses de ce programme arrivent bientôt.",
      noApp: "Sans application à installer",
      memberSince: (date: string) => `Membre depuis le ${date}`,
      visits: (count: number) => `${count} ${count > 1 ? "visites comptées" : "visite comptée"}`,
      tierProgress: (current: string, next: string, remaining: number) =>
        `Palier ${current} · encore ${remaining} visite${remaining > 1 ? "s" : ""} avant ${next}.`,
      tierTop: (current: string) =>
        `Palier ${current} atteint : profitez de votre bonus à chaque visite.`,
    },
    rules: {
      eyebrow: "Vos avantages",
      title: "Les règles du programme",
      welcome: (amount: number, unit: string) =>
        `Bonus de bienvenue : +${amount} ${unit} à l'inscription`,
      birthday: (amount: number, unit: string) =>
        `Anniversaire : +${amount} ${unit} le jour J, une fois par an`,
      happyHour: (days: string, start: string, end: string) =>
        `Heure heureuse : ×2 ${days}, de ${start} à ${end}`,
      tierSilver: (visits: number, bonus: number, unit: string) =>
        bonus > 0
          ? `Argent dès ${visits} visites : +${bonus} ${unit} par visite`
          : `Argent dès ${visits} visites`,
      tierGold: (visits: number, bonus: number, unit: string) =>
        bonus > 0
          ? `Or dès ${visits} visites : +${bonus} ${unit} par visite`
          : `Or dès ${visits} visites`,
      referral: (referrerBonus: number, referrerUnit: string, refereeBonus: number, refereeUnit: string) => {
        if (referrerBonus > 0 && refereeBonus > 0) {
          return `Parrainage : +${referrerBonus} ${referrerUnit} au parrain, +${refereeBonus} ${refereeUnit} au filleul à la première visite du filleul`;
        }
        if (referrerBonus > 0) {
          return `Parrainage : +${referrerBonus} ${referrerUnit} au parrain à la première visite du filleul`;
        }
        return `Parrainage : +${refereeBonus} ${refereeUnit} au filleul à sa première visite`;
      },
    },
    qr: {
      eyebrow: "À présenter au comptoir",
      aria: (code: string) => `QR code de votre carte ${code}`,
      hint: "Scannez ce QR ou dictez ce code au personnel. C'est votre carte.",
      personal: "Code personnel — ne partagez pas cette page.",
    },
    rewards: {
      eyebrow: "Vos récompenses",
      title: "Ce que vous pouvez débloquer",
      empty: "Les récompenses arrivent bientôt. Votre solde reste bien compté.",
      ready: "Prête",
      multi: "Vous avez plusieurs récompenses disponibles : le comptoir peut en retirer plusieurs à la suite.",
    },
    inbox: {
      eyebrow: "Vos messages",
      title: "Vos messages",
      empty: "Aucun message pour le moment.",
      markRead: "Marquer comme lu",
      openedAt: (date: string) => `Lu le ${date}`,
    },
    notifications: {
      eyebrow: "Notifications",
      title: "Comment vous joindre",
      body: "Choisissez les canaux que vous acceptez pour recevoir les nouvelles de ce commerce.",
      web: "Boîte de réception de la carte",
      email: "E-mail",
      whatsapp: "WhatsApp",
      save: "Enregistrer mes préférences",
      saving: "Enregistrement…",
      saved: "Préférences enregistrées.",
      unsubscribe: "Se désinscrire de toutes les notifications",
      unsubscribedTitle: "Vous êtes désinscrit·e des notifications.",
      unsubscribedBody:
        "Vous ne recevrez plus de messages de ce commerce. Votre carte et vos tampons restent intacts.",
      reactivate: "Réactiver les notifications",
    },
    googleReview: {
      eyebrow: "Votre avis compte",
      title: "Votre avis sur Google",
      body: (merchantName: string) =>
        `Partagez votre expérience chez ${merchantName} sur sa fiche Google.`,
      cta: "Laisser un avis sur Google",
      note: "Aucun avantage n'est lié à votre note : votre avis reste libre.",
      invitedTitle: "Merci pour votre intérêt !",
      invitedBody:
        "Vous avez déjà été invité·e à laisser un avis ce mois-ci. Vous pourrez à nouveau être invité·e le mois prochain.",
    },
    referral: {
      eyebrow: "Parrainage",
      title: "Parrainez vos proches",
      body: (referrerBonus: number, referrerUnit: string, refereeBonus: number, refereeUnit: string) => {
        if (referrerBonus > 0 && refereeBonus > 0) {
          return `Partagez votre lien : votre proche reçoit +${refereeBonus} ${refereeUnit} et vous recevez +${referrerBonus} ${referrerUnit} après sa première visite au comptoir.`;
        }
        if (referrerBonus > 0) {
          return `Partagez votre lien : vous recevez +${referrerBonus} ${referrerUnit} après la première visite de votre proche.`;
        }
        return `Partagez votre lien : votre proche reçoit +${refereeBonus} ${refereeUnit} à sa première visite au comptoir.`;
      },
      linkLabel: "Votre lien de parrainage",
      copy: "Copier le lien",
      copied: "Lien copié",
      whatsapp: "Partager sur WhatsApp",
      shareText: (merchantName: string, link: string) =>
        `Rejoins le programme de fidélité de ${merchantName} avec mon lien : ${link}`,
      stats: (count: number, pendingCount: number, bonus: number, unit: string) => {
        const suffix = `+${bonus} ${unit} gagné${bonus > 1 ? "s" : ""}`;
        if (count > 0 && pendingCount > 0) {
          return `${count} filleul${count > 1 ? "s" : ""} venu${count > 1 ? "s" : ""} · ${pendingCount} en attente · ${suffix}`;
        }
        if (count > 0) return `${count} filleul${count > 1 ? "s" : ""} · ${suffix}`;
        if (pendingCount > 0) {
          return `${pendingCount} filleul${pendingCount > 1 ? "s" : ""} en attente de première visite`;
        }
        return "Aucun filleul pour l'instant";
      },
      referredBy: (code: string) => `Vous avez été parrainé·e par ${code}.`,
      note: "Le bonus est crédité à la première visite de chaque filleul ; votre code reste valable tant que le parrainage est actif.",
    },
    privacy:
      "Cette page est votre accès personnel : elle contient un jeton secret. Si vous changez de téléphone, rescanez le QR du comptoir avec le même e-mail pour la retrouver.",
    footer: {
      conditions: "Conditions",
      privacy: "Confidentialité",
      question: (merchantName: string) =>
        `Une question ? Adressez-vous directement à ${merchantName}.`,
    },
  },
};

export type CardMessages = typeof card;
