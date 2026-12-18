import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { CodeField } from "../components/CodeField";
import { Button } from "../../../shared/ui/button";
export function MfaPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Confirmez votre identité"
      description={
        flow.demo
          ? "Saisissez le code transmis par votre canal de sécurité enregistré."
          : "Saisissez le code de votre application d’authentification."
      }
      primary="Vérifier le code"
      secondary="Retour à la connexion"
      note={
        flow.demo
          ? "Vous n’avez pas reçu de code ? Demandez un nouveau code."
          : undefined
      }
    >
      <CodeField />
      {!flow.demo && (
        <Button
          variant="link"
          className="forgot"
          onClick={() => flow.go("mfaRecovery")}
        >
          Utiliser un code de secours
        </Button>
      )}
    </AuthCard>
  );
}
