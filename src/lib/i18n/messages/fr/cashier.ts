/** Cashier terminal, denied screen, claim page and logout button. */
export const cashier = {
  meta: {
    title: "Espace caissier",
    claimTitle: "Activer un caissier",
  },
  denied: {
    badge: "Espace caissier",
    title: "Cet appareil n'est pas connecté.",
    ownerBody:
      "Cet appareil n'est pas activé comme caissier. En tant que responsable, vous pouvez scanner depuis votre propre espace.",
    guestBody:
      "Pour utiliser cet appareil au comptoir, ouvrez le lien d'accès à usage unique fourni par le responsable du commerce. Il se trouve dans son espace « Caissiers ».",
    ownerScan: "Scanner depuis mon espace responsable",
    ownerManage: "Gérer les caissiers",
    ownerLogin: "Je suis le responsable du commerce",
    discover: "Découvrir Jaiza",
  },
  page: {
    roleLabel: "Caissier",
    mobileTitle: (deviceName: string) => `Comptoir · ${deviceName}`,
    eyebrow: "Comptoir",
    title: "Enregistrer une visite",
    body:
      "Scannez la carte du client ou saisissez son code, puis ajoutez sa visite ou remettez sa récompense. Tout le reste de Jaiza reste hors de portée de cet appareil.",
    footerBefore: "Accès caissier limité · ",
    footerAfter: " · Propulsé par ",
  },
  logout: {
    confirm:
      "Se déconnecter de cet appareil ? Il faudra un nouveau lien du responsable pour le réutiliser.",
    button: "Se déconnecter",
    pending: "Déconnexion…",
    error: "Échec de la déconnexion. Réessayez.",
  },
  claim: {
    badge: "Espace caissier",
    eyebrow: "Invitation au comptoir",
    title: (deviceName: string) => `Bonjour, ${deviceName}.`,
    bodyBefore:
      "Activez cet appareil pour enregistrer les visites et remettre les récompenses des clients de ",
    bodyAfter: ".",
    permission:
      "Accès limité au comptoir : chercher une carte, ajouter une visite, remettre une récompense. Ni statistiques, ni liste de clients, ni réglages.",
    validity: "Ce lien est valable 15 minutes et ne fonctionne qu'une seule fois.",
    invalidTitle: "Ce lien n'est plus valable.",
    invalidBody:
      "Il a expiré, a déjà été utilisé, ou l'appareil a été révoqué. Demandez au responsable du commerce de générer un nouveau lien depuis son espace « Caissiers ».",
    backHome: "Retour à l'accueil",
    footerBefore: "Propulsé par ",
    footerAfter: " — démo portfolio, aucune donnée réelle requise.",
    fallbackExpired: "Ce lien n'est plus valable. Demandez un nouveau lien au responsable.",
    fallbackNetwork: "Connexion impossible. Vérifiez le réseau puis réessayez.",
    activate: (deviceName: string) => `Activer « ${deviceName} »`,
    activating: "Activation…",
    noteDevice:
      "Cet appareil gardera l'accès au scanner jusqu'à ce que le responsable le révoque.",
    notePassword:
      "Aucun mot de passe n'est nécessaire : ce lien à usage unique fait office d'invitation.",
  },
  terminal: {
    day: {
      aria: "Compteur du jour",
      visits: "Visites aujourd'hui",
      rewards: "Récompenses du jour",
    },
    lookup: {
      shortCode: "Saisissez le code inscrit sur la carte (ex. C-7K2M9Q).",
      sessionExpired: "Votre session a expiré. Reconnectez-vous pour continuer.",
      fallback: "Impossible de rechercher cette carte.",
      scanned: (code: string) => `Carte ${code} scannée.`,
      multiple: (count: number) =>
        `${count} cartes correspondent à ce code court. Choisissez la bonne.`,
      matchesTitle: "Cartes correspondantes",
      network:
        "Connexion requise pour rechercher une carte. Vérifiez le réseau puis réessayez.",
    },
    camera: {
      unsupported:
        "Ce navigateur ne donne pas accès à la caméra (il faut HTTPS ou localhost). Saisissez le code à la main.",
      notCard:
        "Ce QR code n'est pas une carte Jaiza. Demandez au client d'ouvrir sa carte.",
      denied:
        "L'accès à la caméra a été refusé. Autorisez-le dans les réglages du navigateur, ou saisissez le code à la main.",
      notFound: "Aucune caméra détectée sur cet appareil. Saisissez le code à la main.",
      openFailed: "Impossible d'ouvrir la caméra. Saisissez le code à la main.",
    },
    sync: {
      expired: "Session expirée : impossible de synchroniser. Reconnectez-vous.",
      failed:
        "La synchronisation a échoué. Nouvel essai au prochain retour du réseau.",
      partial: (synced: number, rejected: number, reason: string) =>
        `${synced} opération${synced > 1 ? "s" : ""} synchronisée${synced > 1 ? "s" : ""}. ${rejected} refusée${rejected > 1 ? "s" : ""} : ${reason}`,
      done: (synced: number) =>
        `${synced} visite${synced > 1 ? "s" : ""} hors ligne synchronisée${synced > 1 ? "s" : ""}. Les cartes sont à jour.`,
      rejected: "Les opérations en attente ont été refusées.",
      unknownCard: "carte introuvable",
      offline:
        "Toujours hors ligne : les visites restent en file d'attente sur cet appareil.",
    },
    credit: {
      failed: "La visite n'a pas pu être enregistrée.",
      duplicate: (code: string) =>
        `Cette visite avait déjà été comptée pour ${code}. Rien n'a été ajouté deux fois.`,
      success: (
        amount: number,
        unit: string,
        code: string,
        balance: number,
        balanceUnit: string,
      ) =>
        `+${amount} ${unit} pour ${code} · nouveau solde : ${balance} ${balanceUnit}.`,
      offline: (code: string) =>
        `Hors ligne : la visite de ${code} est mise en file d'attente. Elle sera synchronisée automatiquement, sans double comptage.`,
    },
    redeem: {
      offline:
        "La remise d'une récompense a besoin du réseau pour vérifier le solde. Réessayez dès le retour de la connexion.",
      failed: "La récompense n'a pas pu être remise.",
      success: (
        title: string,
        code: string,
        cost: number,
        unit: string,
        balance: number,
      ) =>
        `« ${title} » remise à ${code} (−${cost} ${unit}). Nouveau solde : ${balance}.`,
      network:
        "Connexion perdue pendant la remise. Vérifiez le solde du client avant de recommencer.",
    },
    undo: {
      lastStamp: (code: string) => `Dernier tampon · ${code}`,
      button: (seconds: number) => `Annuler le dernier tampon (${seconds} s)`,
      pending: "Annulation…",
      success: (
        code: string,
        amount: number,
        unit: string,
        balance: number,
        balanceUnit: string,
      ) =>
        `Dernier tampon annulé pour ${code} (−${amount} ${unit}) · nouveau solde : ${balance} ${balanceUnit}.`,
      alreadyUndone: (code: string) => `Ce tampon avait déjà été annulé pour ${code}.`,
      failed: "Impossible d'annuler ce tampon.",
      expired: "Délai de 30 secondes dépassé : ce tampon ne peut plus être annulé.",
      unavailable:
        "Ce tampon ne peut plus être annulé : une opération plus récente existe sur cette carte.",
      network:
        "Connexion requise pour annuler un tampon. Vérifiez le réseau puis réessayez.",
    },
    status: {
      online: "En ligne",
      offline: "Hors ligne",
      visitStamps: (amount: number, unit: string) => `1 visite = +${amount} ${unit}`,
      visitPoints: (amount: number) => `1 visite = +${amount} points`,
      happyHour: "Heure heureuse ×2",
      queued: (count: number) => `${count} en attente de synchronisation`,
    },
    scanner: {
      eyebrow: "Comptoir",
      title: "Scanner ou saisir un code",
      body:
        "Visez le QR affiché sur la carte du client, ou tapez le code inscrit en dessous.",
      videoAria: "Aperçu de la caméra pour scanner le QR code",
      starting: "Ouverture de la caméra…",
      placeQr: "Placez le QR dans le cadre",
      unavailable: "Caméra indisponible",
      ready: "Prêt à scanner",
      cameraHint:
        "Autorisez la caméra pour lire le QR de la carte, ou utilisez le code ci-dessous.",
      stopCamera: "Arrêter la caméra",
      retryCamera: "Réessayer avec la caméra",
      startCamera: "Activer la caméra",
      divider: "ou saisir le code",
      codeLabel: "Code client",
      search: "Rechercher",
      hint:
        "Le code figure sous le QR de la carte (ex. C-7K2M9Q). Un code court (ex. 2M9Q) suffit — Entrée pour rechercher.",
      usbToggle: "Mode douchette",
      usbReady:
        "Douchette prête : scannez le code, la recherche se lance automatiquement.",
    },
    feedback: {
      title: "Retour au comptoir",
      hint: "Confirme les visites, les annulations et les erreurs sur cet appareil.",
      sound: "Son",
      haptic: "Vibration",
    },
    queue: {
      title: (count: number) => `${count} visite${count > 1 ? "s" : ""} en attente`,
      body: (count: number) =>
        `Enregistrée${count > 1 ? "s" : ""} hors ligne sur cet appareil. La synchronisation est sans risque : chaque opération porte une référence unique.`,
      syncing: "Synchronisation…",
      sync: "Synchroniser",
      offline: "Hors ligne",
    },
    client: {
      rewardReady: "Récompense prête",
      visits: (count: number) => `${count} visite${count > 1 ? "s" : ""}`,
      lastVisit: (relative: string) => `Dernière visite ${relative}`,
      firstVisit: "Première visite à venir",
      overflow: (amount: number, unit: string) =>
        `+${amount} ${unit} au-delà de la carte : la progression continue vers les paliers suivants.`,
      available: (title: string, cost: number, unit: string) =>
        `« ${title} » est disponible (${cost} ${unit}).`,
      remainingBefore: "Encore ",
      remainingAfter: (unit: string, title: string) => ` ${unit} avant « ${title} ».`,
      noRewards: "Aucune récompense active pour le moment.",
      redeemTitle: "Remettre une récompense",
      redeemEmpty:
        "Ajoutez une récompense depuis « Récompenses » pour pouvoir en remettre.",
      rewardAvailable: " · disponible",
      rewardMissing: (missing: number, unit: string) =>
        ` · encore ${missing} ${unit}`,
      redeemButton: "Remettre",
      creditPending: "Enregistrement…",
      creditStamps: (amount: number, unit: string) => `Ajouter +${amount} ${unit}`,
      creditPoints: (amount: number) => `Ajouter +${amount} points`,
      creditNoteOnline:
        "La visite est enregistrée immédiatement. Utilisez une seule fois par passage.",
      creditNoteOffline:
        "Hors ligne : la visite sera mise en file d'attente puis synchronisée automatiquement.",
      joined: (date: string) => `Inscrit le ${date}`,
      newCard: "Nouvelle carte",
    },
    empty: {
      title: "La carte du client, en un geste.",
      body:
        "Scannez le QR ou saisissez le code : le solde s'affiche, et vous ajoutez la visite ou remettez la récompense dans la foulée.",
      step1: "Le client ouvre sa carte sur son téléphone et vous montre son QR.",
      step2: "Vous scannez (ou tapez le code C-XXXXXX) et vérifiez son solde.",
      step3Stamps: (amount: number, unit: string) =>
        `Vous ajoutez +${amount} ${unit} pour la visite.`,
      step3Points: (amount: number) => `Vous ajoutez +${amount} points pour la visite.`,
      step4: "Si une récompense est prête, remettez-la : le solde se met à jour.",
      offlineNote:
        "Sans réseau ? Le tampon est mis en file d'attente sur cet appareil et synchronisé plus tard.",
    },
  },
};

export type CashierMessages = typeof cashier;
