import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { Lock } from "lucide-react";
export function AccessDeniedPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Vous n’avez pas accès à cette page"
      description="Les permissions de votre compte ne permettent pas d’effectuer cette action."
      primary="Retour au tableau de bord"
      secondary="Se déconnecter"
      note="L’autorisation est contrôlée côté serveur."
      icon={Lock}
    ></AuthCard>
  );
}
