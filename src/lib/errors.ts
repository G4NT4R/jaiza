/** Error codes shared by server logic, API routes and forms. */
export type AppErrorCode =
  | "not_found"
  | "invalid_email"
  | "invalid_birthday"
  | "consent_required"
  | "free_limit_reached"
  | "client_not_found"
  | "reward_not_found"
  | "reward_inactive"
  | "insufficient_balance"
  | "invalid_reference"
  | "reference_conflict"
  | "invalid_amount"
  | "invalid_reason"
  | "invalid_input"
  | "unauthorized"
  | "rate_limited"
  | "undo_expired"
  | "undo_unavailable";

const MESSAGES: Record<AppErrorCode, string> = {
  not_found: "Ce programme n'existe pas ou n'est plus actif.",
  invalid_email: "Cet e-mail n'a pas l'air valide. Vérifiez-le et réessayez.",
  invalid_birthday: "Renseignez un jour et un mois d'anniversaire valides.",
  consent_required: "Merci d'accepter les conditions et la politique de confidentialité pour obtenir votre carte.",
  free_limit_reached: "Ce programme est complet pour le moment. Revenez bientôt !",
  client_not_found: "Ce code n'existe pas. Vérifiez-le ou scannez à nouveau.",
  reward_not_found: "Cette récompense n'existe plus.",
  reward_inactive: "Cette récompense n'est plus proposée.",
  insufficient_balance: "Le solde du client n'est pas suffisant pour cette récompense.",
  invalid_reference: "Référence de transaction manquante ou invalide.",
  reference_conflict: "Cette référence a déjà été utilisée pour une autre opération.",
  invalid_amount: "Le montant doit être un nombre entier non nul.",
  invalid_reason: "Indiquez un motif entre 2 et 120 caractères.",
  invalid_input: "Certaines informations sont invalides. Vérifiez le formulaire.",
  unauthorized: "Vous devez être connecté pour faire cela.",
  rate_limited: "Trop de tentatives. Réessayez dans quelques instants.",
  undo_expired: "Le délai de 30 secondes pour annuler ce tampon est dépassé.",
  undo_unavailable: "Ce tampon ne peut plus être annulé.",
};

export function errorMessage(code: string): string {
  return MESSAGES[code as AppErrorCode] ?? "Une erreur est survenue. Réessayez.";
}

export class AppError extends Error {
  code: AppErrorCode;
  status: number;
  constructor(code: AppErrorCode, status = 400, message?: string) {
    super(message ?? MESSAGES[code]);
    this.name = "AppError";
    this.code = code;
    this.status = status;
  }
}
