import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { CircleCheck } from "lucide-react";
export function PasswordChangedPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Mot de passe modifié"
      description="Votre mot de passe a été mis à jour. Connectez-vous avec vos nouveaux identifiants."
      primary="Aller à la connexion"
      icon={CircleCheck}
    ></AuthCard>
  );
}
