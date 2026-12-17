import type { AuthFlow } from "../model/useAuthFlow";
import { AuthCard } from "../components/AuthCard";
import { Button } from "../../../shared/ui/button";
import { EmailField } from "../components/EmailField";
import { Password } from "../components/Password";
export function LoginPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Bienvenue sur Kitunga"
      description="Connectez-vous avec vos identifiants administrateur."
      primary="Se connecter"
      note="Vous n’avez pas encore accès ? Contactez votre responsable."
      footer={
        !flow.demo && (
          <Button
            type="button"
            variant="link"
            className="activate"
            onClick={() => flow.go("activation")}
          >
            Activer mon compte
          </Button>
        )
      }
    >
      <EmailField email={flow.email} mail={flow.mail} />
      <Password />
      <Button
        variant="link"
        type="button"
        className="forgot"
        onClick={() => flow.go("recovery")}
      >
        Mot de passe oublié ?
      </Button>
    </AuthCard>
  );
}
