import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { Clock3 } from "lucide-react";
export function SessionExpiredPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Votre session a expiré"
      description="Pour protéger vos informations, reconnectez-vous avant de poursuivre."
      primary="Se reconnecter"
      note="Vos permissions seront revérifiées à la reconnexion."
      icon={Clock3}
    ></AuthCard>
  );
}
