import { AuthCard } from "../components/AuthCard";
import type { AuthFlow } from "../model/useAuthFlow";

export function RetrySetupPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Reprendre la configuration"
      description="Votre code a été accepté. Réessayez de charger le QR code avant la fin du délai de cinq minutes, sans saisir un autre code."
      primary="Recharger le QR code"
      secondary="Retour à la connexion"
    />
  );
}
