import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { EmailField } from "../components/EmailField";
export function ForgotPasswordPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Mot de passe oublié ?"
      description="Indiquez l’adresse e-mail associée à votre compte administrateur."
      primary="Envoyer les instructions"
      secondary="Retour à la connexion"
      note="Pour votre sécurité, nous ne confirmons pas l’existence du compte."
    >
      <EmailField email={flow.email} mail={flow.mail} />
    </AuthCard>
  );
}
