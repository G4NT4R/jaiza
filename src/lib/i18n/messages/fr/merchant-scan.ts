/** Merchant — scan a card page header and offline note. */
export const merchantScan = {
  meta: {
    title: "Scanner une carte",
  },
  eyebrow: "Comptoir",
  title: "Scanner une carte",
  description:
    "Un geste entre le client et sa récompense : scannez le QR de sa carte ou saisissez son code, puis ajoutez la visite.",
  note: {
    lead: "Bon à savoir :",
    beforeCode: "la caméra fonctionne sur HTTPS ou sur",
    afterCode:
      ". Sur un appareil sans caméra (ou en HTTP simple), la saisie du code reste disponible. En cas de coupure réseau, les visites créditées hors ligne sont mises en file d'attente et synchronisées automatiquement dès le retour de la connexion — sans jamais compter deux fois.",
  },
};

export type MerchantScanMessages = typeof merchantScan;
