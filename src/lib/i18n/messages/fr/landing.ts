/** Public landing page: header, sections, pricing, FAQ, CTA and footer. */
export const landing = {
  meta: {
    title: "Jaiza — Chaque visite a sa récompense",
    description:
      "La carte de fidélité de vos clients, sur leur téléphone. Un QR au comptoir, un tampon par visite, des récompenses concrètes. Gratuit jusqu'à 30 clients.",
  },
  og: {
    badge: "Carte de fidélité · sans application",
    headline: "Chaque visite a sa récompense.",
    subline: "La carte de vos clients sur leur téléphone. Un QR au comptoir, un tampon par visite.",
    imageAlt: "Jaiza — Chaque visite a sa récompense.",
  },
  nav: {
    label: "Navigation principale",
    features: "Fonctionnalités",
    how: "Comment ça marche",
    pricing: "Tarifs",
    faq: "FAQ",
  },
  header: {
    login: "Se connecter",
    signup: "Créer mon programme",
  },
  hero: {
    badge: "La fidélité des commerces de proximité, sans carte en plastique",
    titleBefore: "Chaque visite a sa ",
    titleHighlight: "récompense.",
    body: "Jaiza installe votre carte de fidélité sur le téléphone de vos clients : un QR au comptoir, un tampon par visite, et une récompense qui donne envie de revenir. Vous, vous voyez enfin qui revient.",
    signup: "Créer mon programme",
    demo: "Essayer la démo",
    demoPending: "Ouverture de la démo…",
    demoPrefix: "Démo ouverte : ",
    demoSuffix: " — aucune inscription nécessaire.",
    bullets: ["Gratuit jusqu'à 30 clients", "Prêt en 5 minutes", "Sans engagement"],
    card: {
      tagline: "Le café qui vous connaît.",
      readyMerchant: "Café Zellige",
      readyLabel: "Récompense prête",
      counterLabel: "Au comptoir",
      counterDetail: "Visite ajoutée · +1 tampon",
    },
  },
  sectors: {
    intro: "Pensé pour les comptoirs :",
    items: [
      "Cafés & salons de thé",
      "Boulangeries",
      "Restaurants & snacks",
      "Coiffeurs & beauté",
      "Boutiques",
      "Salles de sport",
    ],
  },
  how: {
    eyebrow: "Comment ça marche",
    title: "Trois gestes au comptoir. C'est tout.",
    body: "Pas de formation, pas de matériel. Vous créez le programme, vous affichez le QR, vous tamponnez. Le client n'a qu'à scanner.",
    steps: [
      {
        title: "Créez votre programme",
        body: "Tampons ou points, rythme, récompenses, couleur : l'aperçu de la carte se met à jour en direct. Comptez cinq minutes.",
      },
      {
        title: "Affichez votre QR",
        body: "Imprimez l'affiche et posez-la au comptoir. Le client scanne, accepte les conditions, et sa carte apparaît en dix secondes.",
      },
      {
        title: "Un tampon par visite",
        body: "Le caissier scanne la carte — ou tape le code C-XXXXXX. Le compteur grimpe, la récompense se débloque, et se retire en un geste.",
      },
    ],
    poster: {
      eyebrow: "Affiche A4",
      line1: "Scannez,",
      line2: "c'est offert.",
      note: "Votre QR est prêt à imprimer.",
    },
    progress: "5 / 8 tampons",
  },
  tour: {
    eyebrow: "Visite guidée",
    title: "Du QR scanné à la récompense, en quatre gestes.",
    body: "La démo animée montre le parcours complet : le client rejoint le programme, sa carte apparaît, le caissier ajoute un tampon, la récompense se débloque.",
    badge: "Démo animée",
    gifAlt:
      "Démo animée : le client rejoint le programme, sa carte apparaît, le caissier ajoute un tampon et la récompense se débloque.",
    steps: [
      {
        title: "Le client scanne le QR",
        body: "L'affiche au comptoir ouvre la page d'inscription du commerce.",
      },
      {
        title: "Sa carte s'ouvre",
        body: "Un prénom, les conditions acceptées : la carte web est prête, sans application.",
      },
      {
        title: "Le caissier tamponne",
        body: "Scan ou code C-XXXXXX : la visite est comptée en un geste.",
      },
      {
        title: "La récompense se débloque",
        body: "Au palier atteint, le client repart avec sa récompense.",
      },
    ],
    demo: "Essayer la démo",
    demoPending: "Ouverture de la démo…",
  },
  stats: {
    eyebrow: "En chiffres",
    title: "Simple à lancer, pensé pour le comptoir.",
    items: [
      {
        id: "clients",
        value: 30,
        label: "clients inclus dans l'offre gratuite",
        detail: "Sans carte bancaire ni essai qui expire.",
      },
      {
        id: "minutes",
        value: 5,
        label: "minutes pour créer votre programme",
        detail: "Le QR et l'affiche sont prêts dans la foulée.",
      },
      {
        id: "qr",
        value: 1,
        label: "QR à afficher au comptoir",
        detail: "Une affiche A4 suffit pour démarrer.",
      },
      {
        id: "apps",
        value: 0,
        label: "application à installer côté client",
        detail: "La carte s'ouvre dans le navigateur.",
      },
    ],
  },
  calculator: {
    eyebrow: "Calculateur",
    title: "Ce que votre comptoir peut générer.",
    body: "Ajustez le nombre de clients et leurs visites par mois : Jaiza estime les visites, les récompenses et la formule qu'il vous faut.",
    clientsLabel: "Clients actifs",
    visitsLabel: "Visites par client et par mois",
    clientsUnit: "clients",
    visitsUnit: "visites",
    perMonthUnit: "visites / mois",
    formulaLabel: "Votre calcul",
    results: {
      visitsPerMonth: "Visites par mois",
      visitsPerYear: "Visites par an",
      rewards: "Récompenses débloquées",
      rewardsHint: "Base : 1 récompense pour 8 visites, comme la carte de démo.",
      plan: "Formule conseillée",
      free: "Gratuit",
      freeHint: "Jusqu'à 30 clients : 0 MAD.",
      pro: "Jaiza Pro",
      proHint: "249 MAD / mois au-delà de 30 clients.",
      pricePeriod: "MAD / mois",
    },
    footnote:
      "Estimation indicative pour un programme tampons à 8 visites ; les récompenses réelles dépendent de vos seuils.",
  },
  features: {
    eyebrow: "Dans la boîte",
    title: "Tout ce qu'il faut pour donner envie de revenir.",
    body: "Le parcours complet, du QR scanné à la récompense servie — sans briques inutiles.",
    items: [
      {
        title: "La carte qui vit sur leur téléphone",
        body: "Pas d'app à installer, pas de carte en plastique. Le client scanne le QR du comptoir et obtient une carte web à garder en favori, avec son code C-XXXXXX et son QR à présenter à chaque visite.",
      },
      {
        title: "Des récompenses qui se débloquent",
        body: "Café offert à 8 tampons, pâtisserie à 12, brunch à 20 : chaque palier se débloque tout seul. Modifiez, ajoutez ou mettez en pause une récompense — la carte suit dans la seconde.",
      },
      {
        title: "Un scanner qui tient dans la poche",
        body: "Le responsable ou un caissier scanne la carte avec la caméra, ou tape le code au clavier. Un geste, et le tampon est compté. Chaque caissier reçoit son propre accès, révocable à tout instant.",
      },
      {
        title: "Même quand le réseau hésite",
        body: "Un tampon enregistré hors ligne part dans une file locale et se synchronise au retour de la connexion. Chaque opération porte une référence unique : un rejeu ne compte jamais deux fois.",
      },
      {
        title: "Le tableau de bord des retours",
        body: "Clients inscrits, taux de retour, visites des 14 derniers jours, récompenses prêtes à servir : vous voyez ce qui fait revenir les gens, et qui est prêt à repartir avec sa récompense.",
      },
      {
        title: "Vos clients restent les vôtres",
        body: "Quand vous collectez les e-mails, ils sont chiffrés et ne s'affichent jamais dans votre espace. Le consentement est versionné, l'export CSV ne contient aucune donnée personnelle.",
      },
    ],
  },
  brand: {
    eyebrow: "Votre marque, signée Jaiza",
    title: "La carte ressemble à votre commerce, pas à un logiciel.",
    body: "Choisissez votre couleur, importez votre logo, ajoutez une phrase qui vous ressemble. Les tampons restent safran, le texte reste lisible, et la signature « Propulsé par Jaiza » reste sur la carte, sur toutes les formules. Le client voit votre nom d'abord.",
    yourColors: "Vos couleurs",
    contrast: "Contraste vérifié",
    cards: {
      cafe: {
        tagline: "Le café qui vous connaît.",
      },
      studio: {
        tagline: "Coiffure & soin · Rabat",
      },
      grocery: {
        tagline: "Les bons produits, près de chez vous.",
      },
      mode: {
        stamps: "Tampons",
        points: "Points",
      },
      pointsSuffix: "points cumulés",
    },
  },
  pricing: {
    eyebrow: "Tarifs",
    titleLine1: "Gratuit pour commencer.",
    titleLine2: "Pro quand le comptoir est plein.",
    body: "Tant que vous avez moins de 30 clients, vous ne payez rien. Pas d'essai qui expire, pas de carte bancaire pour démarrer.",
    free: {
      name: "Gratuit",
      price: "0",
      period: "MAD / mois",
      body: "Pour lancer votre programme et voir vos clients revenir.",
      features: [
        "Jusqu'à 30 clients actifs",
        "1 point de vente",
        "Carte web + QR à imprimer",
        "Tampons ou points, récompenses illimitées",
        "Jusqu'à 3 caissiers",
        "Tableau de bord et export sans e-mail",
      ],
      cta: "Créer mon programme",
    },
    pro: {
      name: "Jaiza Pro",
      badge: "Sans limite de clients",
      price: "249",
      period: "MAD / mois",
      yearly: "ou 2 490 MAD / an — deux mois offerts",
      body: "Pour les commerces où le comptoir ne désemplit pas.",
      features: [
        "Clients illimités",
        "Tout le plan Gratuit",
        "Caissiers illimités",
        "Export CSV de vos clients",
        "Récompenses et marque personnalisées",
      ],
      cta: "Passer à Pro dans la démo",
      note: "Paiement simulé : aucune carte bancaire demandée dans cette démo.",
    },
  },
  faq: {
    eyebrow: "Questions fréquentes",
    title: "Ce qu'on nous demande au comptoir.",
    body: "Une autre question ? La démo répond en direct : créez un programme, scannez une carte, regardez les chiffres bouger.",
    demo: "Ouvrir la démo",
    demoPending: "Ouverture…",
    items: [
      {
        q: "Ai-je besoin d'une carte physique ou d'un appareil spécial ?",
        a: "Non. Une affiche A4 avec votre QR suffit : imprimez-la depuis votre espace et posez-la au comptoir. Le téléphone du caissier (ou le vôtre) sert de scanner. Une plaque NFC pourra rejoindre le dispositif plus tard.",
      },
      {
        q: "Mes clients doivent-ils installer une application ?",
        a: "Non plus. La carte s'ouvre dans le navigateur en scannant le QR. Le client peut l'ajouter à son écran d'accueil, et retrouver sa carte sur un autre téléphone en rescannant le QR avec le même e-mail.",
      },
      {
        q: "Que voit un caissier ?",
        a: "Uniquement le scanner, le solde du client après recherche, et les boutons pour ajouter un tampon ou retirer une récompense. Ni la liste des clients, ni les réglages, ni le tableau de bord. Son accès est un lien à usage unique, révocable immédiatement.",
      },
      {
        q: "Puis-je changer de mode (tampons ↔ points) plus tard ?",
        a: "Tant qu'aucun client n'a de solde, oui. Dès que des tampons ou des points ont été comptés, le mode se verrouille pour ne pas mélanger deux unités ; vous restez libre de modifier le rythme, les récompenses et les seuils.",
      },
      {
        q: "Combien ça coûte ?",
        a: "Gratuit jusqu'à 30 clients. Au-delà, Jaiza Pro coûte 249 MAD par mois et par point de vente, ou 2 490 MAD par an (deux mois offerts). Dans cette démonstration, l'abonnement est simulé : aucune carte bancaire n'est demandée.",
      },
      {
        q: "Et mes données, où sont-elles ?",
        a: "Cette démo stocke tout dans une base SQLite/libSQL. Les e-mails clients sont chiffrés (AES-256-GCM) et recherchés via une empreinte HMAC, jamais en clair. Un déploiement réel utiliserait une base hébergée (Turso ou Supabase) et des sauvegardes — c'est un projet portfolio, pas un service commercial.",
      },
    ],
  },
  cta: {
    title: "Votre prochaine récompense se prépare au comptoir.",
    body: "Créez votre programme en cinq minutes, ou entrez directement dans la démo et tamponnez une visite pour voir la carte réagir.",
    signup: "Créer mon programme",
    demo: "Essayer la démo",
    demoPending: "Ouverture…",
  },
  footer: {
    about: "La carte de fidélité des commerces de proximité au Maroc. Chaque visite a sa récompense — et votre comptoir, enfin, sait qui revient.",
    productTitle: "Produit",
    product: {
      how: "Comment ça marche",
      features: "Fonctionnalités",
      tour: "Visite guidée",
      calculator: "Calculateur",
      pricing: "Tarifs",
      merchantSpace: "Espace commerçant",
      signup: "Créer mon programme",
    },
    infoTitle: "Informations",
    info: {
      conditions: "Conditions d'utilisation",
      privacy: "Confidentialité & données",
      notice: "Mentions légales",
      joinExample: "Exemple de page client",
    },
    copyright: "© 2026 Jaiza. Tous droits réservés.",
    disclaimer:
      "Projet portfolio — démonstration. Paiements, e-mails et Google Wallet sont simulés ou désactivés ; aucune carte bancaire n'est demandée.",
  },
  demoRewards: [
    { title: "Café offert", description: "Un espresso ou un allongé, c'est nous." },
    { title: "Pâtisserie maison", description: "Un pain au chocolat ou une corne de gazelle." },
    { title: "Brunch du week-end", description: "Formule complète, jus pressé inclus." },
  ],
};

export type LandingMessages = typeof landing;
