import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { CodeField } from "../components/CodeField";
export function VerifyEmailPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Vérifiez votre adresse"
      description="Si votre compte est éligible, un code a été envoyé par e-mail."
      primary="Vérifier le code"
      secondary="Retour à la connexion"
    >
      <CodeField />
    </AuthCard>
  );
}
