import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { ShieldCheck } from "lucide-react";
import { Password } from "../components/Password";
export function ReauthenticatePage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Vérification requise"
      description="Avant une opération sensible, confirmez à nouveau votre identité."
      primary="Confirmer et poursuivre"
      secondary="Annuler l’opération"
      note="Cette confirmation ne remplace pas les permissions côté serveur."
      icon={ShieldCheck}
    >
      <Password />
    </AuthCard>
  );
}
