import type { Metadata } from "next";
import { ForgotForm } from "../_components/auth-forms";

export const metadata: Metadata = {
  title: "Mot de passe oublié",
  description: "Recevez un lien pour réinitialiser votre mot de passe Jaiza.",
};

export default function ForgotPasswordPage() {
  return <ForgotForm />;
}
