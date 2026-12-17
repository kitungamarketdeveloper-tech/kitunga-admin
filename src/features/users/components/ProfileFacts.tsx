import { Fragment } from "react";
import { Card } from "../../../shared/ui/card";
import { roles, statuses, checks, type Profile } from "../model/accounts";
function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl>
      {items.map(([key, value]) => (
        <Fragment key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
export function ProfileFacts({ user }: { user: Profile }) {
  const role = roles[user.role],
    status = statuses[user.status],
    check = checks[user.check];
  const merchant = user.role === "producer" || user.role === "wholesale";
  return (
    <>
      <Card className="identity-facts">
        <h2>Identité et activité</h2>
        <Facts
          items={[
            ["Nom du profil", user.name],
            ["Profil", role],
            ["Commune", user.commune],
            ["Téléphone", user.phone],
            ["Vérification", check],
            ["État du compte", status],
          ]}
        />
      </Card>
      {merchant ? (
        <Card>
          <h2>Coordonnées de règlement</h2>
          <small>
            Coordonnées déclarées dans le dossier client, non vérifiées ici.
          </small>
          <Facts
            items={[
              ["Réseau", user.payout?.network ?? "Non renseigné"],
              ["Numéro de versement", user.payout?.number ?? "Non renseigné"],
              ["Titulaire", user.payout?.holder ?? "Non renseigné"],
              [
                "Statut payout",
                user.check === "approved"
                  ? "Vérifié"
                  : "Non confirmé dans cette fiche",
              ],
            ]}
          />
          <div className="profile-note">
            {user.check === "approved"
              ? "Coordonnées de règlement vérifiées."
              : "Vérification requise avant activation du compte marchand."}
          </div>
        </Card>
      ) : (
        <Card>
          <h2>Vérification & statut</h2>
          <small>Informations du profil</small>
          <Facts
            items={[
              ["Type de compte", role],
              ["Statut de contrôle", check],
              ["État de compte", status],
              ["Justificatifs", "Non renseignés"],
            ]}
          />
          <div className="profile-note">
            {user.role === "rider"
              ? "Identité vérifiée. Affectations et rémunérations restent des modules distincts."
              : "Le numéro de téléphone a été vérifié par SMS."}
          </div>
        </Card>
      )}
    </>
  );
}
