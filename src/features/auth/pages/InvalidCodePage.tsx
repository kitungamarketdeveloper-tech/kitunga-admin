import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { CodeField } from "../components/CodeField";
export function InvalidCodePage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Code non reconnu"
      description="Le code saisi n’a pas pu être vérifié. Vérifiez-le et réessayez."
      primary="Réessayer"
      secondary="Retour à la connexion"
      alert={
        flow.demo
          ? "Code invalide. Veuillez ressaisir le code reçu."
          : "Vérifiez le code dans votre application ou reconnectez-vous."
      }
    >
      <CodeField invalid />
    </AuthCard>
  );
}
