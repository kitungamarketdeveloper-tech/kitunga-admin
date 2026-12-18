import { Input } from "../../../shared/ui/input";
import { Label } from "../../../shared/ui/label";
import { AuthCard } from "../components/AuthCard";
import { EmailField } from "../components/EmailField";
import { Password } from "../components/Password";
import type { AuthFlow } from "../model/useAuthFlow";

export function MfaRecoveryPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Utiliser un code de secours"
      description="La validation de ce code déconnectera toutes vos sessions et désactivera votre ancien appareil. Préparez votre nouvelle application d’authentification."
      primary="Vérifier et configurer mon appareil"
      secondary="Retour à la connexion"
      note="Chaque code ne peut servir qu’une fois. Vous aurez cinq minutes pour terminer la configuration."
    >
      <EmailField email={flow.email} mail={flow.mail} />
      <Password />
      <div className="field">
        <Label htmlFor="recovery-code">Code de secours</Label>
        <Input
          id="recovery-code"
          name="code"
          type="text"
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          pattern="[a-fA-F0-9]{4}-?[a-fA-F0-9]{4}"
          title="Huit caractères de 0 à 9 et de A à F, avec ou sans tiret."
          placeholder="XXXX-XXXX"
          maxLength={9}
        />
      </div>
    </AuthCard>
  );
}
