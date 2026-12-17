import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
export function ExpiredCodePage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Ce code n’est plus valide"
      description={
        flow.demo
          ? "Pour continuer, demandez un nouveau code de sécurité."
          : "Le délai de vérification est écoulé. Reconnectez-vous."
      }
      primary={flow.demo ? "Recevoir un nouveau code" : "Se reconnecter"}
      secondary={flow.demo ? "Retour à la connexion" : undefined}
      warning
      alert="Le code précédent ne peut plus être utilisé."
    ></AuthCard>
  );
}
