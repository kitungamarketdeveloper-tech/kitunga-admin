import { AuthCard } from "../components/AuthCard";
import type { AuthFlow } from "../model/useAuthFlow";

export function RecoveryCodesPage({ flow }: { flow: AuthFlow }) {
  return (
    <AuthCard
      flow={flow}
      title="Vos codes de secours"
      description="Copiez ces dix codes dans un endroit sûr, séparé de votre téléphone. Ils ne seront affichés qu’une seule fois. Chaque code permet une seule récupération."
      primary="Retour à la connexion"
      note={
        flow.replacing
          ? "Vos anciens codes de secours ne sont plus valides."
          : undefined
      }
    >
      <ul className="recovery-list" aria-label="Codes de secours">
        {flow.codes.map((code, index) => (
          <li key={index}>
            <code>{code}</code>
          </li>
        ))}
      </ul>
      <label className="recovery-saved">
        <input type="checkbox" name="saved" required />
        J’ai mis mes codes en lieu sûr.
      </label>
    </AuthCard>
  );
}
