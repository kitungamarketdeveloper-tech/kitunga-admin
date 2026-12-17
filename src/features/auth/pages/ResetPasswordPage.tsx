import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { Password } from "../components/Password";
export function ResetPasswordPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Définissez un nouveau mot de passe"
      description="Choisissez un mot de passe sécurisé pour retrouver votre accès."
      primary="Mettre à jour le mot de passe"
      secondary="Annuler"
      note="Respectez les règles de sécurité indiquées par le système."
    >
      <Password create />
      <Password create confirm />
    </AuthCard>
  );
}
