import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { Mail } from "lucide-react";
export function InstructionsSentPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Vérifiez votre boîte e-mail"
      description="Si un compte correspond à cette adresse, des instructions de récupération seront envoyées."
      primary={flow.demo ? "Retour à la connexion" : "Saisir le code reçu"}
      secondary="Renvoyer les instructions"
      note="Vérifiez également vos courriers indésirables."
      icon={Mail}
    ></AuthCard>
  );
}
