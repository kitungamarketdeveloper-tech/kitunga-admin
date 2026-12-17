import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { EmailField } from "../components/EmailField";
export function ActivateAccountPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Activer mon compte"
      description="Saisissez votre adresse e-mail administrateur."
      primary="Recevoir le code"
      secondary="Retour à la connexion"
    >
      <EmailField email={flow.email} mail={flow.mail} />
    </AuthCard>
  );
}
