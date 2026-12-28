/** Merchant — analytics screen (KPIs, charts, cohorts, top clients, reports). */
export const merchantAnalytics = {
  meta: {
    title: "Analytique",
  },
  header: {
    eyebrow: "Pilotage",
    title: "Analytique",
    description:
      "Suivez les visites, la rétention et les récompenses remises, puis exportez vos chiffres ou téléchargez le rapport mensuel.",
    exportCsv: "Exporter en CSV",
  },
  range: {
    label: "Période analysée",
    days: (days: number) => `${days} jours`,
    ariaLabel: (days: number) => `Afficher les ${days} derniers jours`,
  },
  kpis: {
    visits: {
      label: "Visites",
      sub: (count: number, unit: string) => `${count} ${unit} crédités sur la période`,
    },
    activeClients: {
      label: "Clients actifs",
      sub: (active: number, total: number) => `${active} sur ${total} clients inscrits`,
    },
    retention: {
      label: "Rétention",
      sub: (retained: number, total: number) =>
        `${retained} client${retained > 1 ? "s" : ""} sur ${total} revenu${retained > 1 ? "s" : ""} au moins 2 fois`,
    },
    redemption: {
      label: "Taux de remise des récompenses",
      sub: (redeemers: number, active: number, rewards: number) =>
        `${rewards} récompense${rewards > 1 ? "s" : ""} remise${rewards > 1 ? "s" : ""} · ${redeemers} client${redeemers > 1 ? "s" : ""} sur ${active} actif${active > 1 ? "s" : ""}`,
    },
  },
  daily: {
    eyebrow: "Fréquentation",
    title: "Visites par jour",
    visits: (count: number): string => (count > 1 ? "visites" : "visite"),
    peak: (count: number) => `Pic : ${count}`,
    ariaLabel: (total: number, days: number) => `${total} visites sur les ${days} derniers jours`,
    barTitle: (date: string, count: number) =>
      `${date} : ${count} ${count > 1 ? "visites" : "visite"}`,
    description:
      "Chaque barre représente les visites créditées (tampons ou points ajoutés) un jour donné, dans le fuseau horaire du commerce.",
  },
  hourly: {
    eyebrow: "Rythme",
    title: "Visites par heure",
    peak: (range: string, count: number) => `Pic à ${range} : ${count}`,
    ariaLabel: (total: number) => `${total} visites réparties par heure`,
    barTitle: (hour: string, count: number) =>
      `${hour} : ${count} ${count > 1 ? "visites" : "visite"}`,
    description:
      "Répartition des visites créditées selon l'heure locale du commerce sur la période.",
    noPeak: "Aucune visite sur la période.",
  },
  retention: {
    eyebrow: "Fidélité",
    title: "Rétention par cohorte",
    description: "Part des clients inscrits chaque mois qui sont revenus au moins deux fois.",
    row: (label: string, retained: number, joined: number, rate: number) =>
      `${label} : ${retained} clients sur ${joined} revenus (${rate} %)`,
    value: (retained: number, joined: number) => `${retained}/${joined}`,
    percent: (rate: number) => `${rate} %`,
    empty: "Aucune inscription sur les 6 derniers mois.",
  },
  top: {
    eyebrow: "Meilleurs clients",
    title: "Top clients de la période",
    description: "Classés par nombre de visites sur la période sélectionnée.",
    rank: "Rang",
    card: "Carte",
    visitsPeriod: "Visites période",
    visitsTotal: "Visites totales",
    balance: "Solde",
    lastVisit: "Dernière visite",
    emptyTitle: "Aucune visite sur la période.",
    emptyBody: "Dès qu'une visite est créditée, les meilleurs clients apparaissent ici.",
    seeCard: (code: string) => `Voir la fiche de ${code}`,
  },
  report: {
    eyebrow: "Rapport mensuel",
    title: "Votre mois en un PDF",
    description:
      "Un récapitulatif prêt à imprimer : indicateurs clés, visites par jour et par heure, et meilleurs clients du mois choisi.",
    monthLabel: "Mois du rapport",
    download: "Télécharger le PDF",
    hint: "Le rapport est généré à la demande, sans envoyer de données à un tiers.",
  },
};

export type MerchantAnalyticsMessages = typeof merchantAnalytics;
