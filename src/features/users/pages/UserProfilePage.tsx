import { decisionLabels } from "../../../shared/accounts/decisions";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { Verification } from "../components/Verification";
import { ProfileFacts } from "../components/ProfileFacts";
import { DecisionDialog } from "../components/DecisionDialog";
import { permitted, type Profile } from "../model/accounts";
import type {
  DecisionKind,
  Decision,
} from "../../../shared/accounts/decisions";
export function UserProfilePage({
  user,
  can,
  confirm,
  events,
}: {
  user: Profile;
  can: (key: string) => boolean;
  confirm: (kind: DecisionKind, reason: string) => void;
  events: Decision[];
}) {
  const merchant = user.role === "producer" || user.role === "wholesale";
  return (
    <div className="users">
      <div className="users-heading">
        <Button asChild variant="ghost">
          <a
            className="profile-link"
            href="#/utilisateurs"
            onClick={(e) => {
              if (
                history.state?.fromRegister &&
                !e.metaKey &&
                !e.ctrlKey &&
                !e.shiftKey &&
                !e.altKey
              ) {
                e.preventDefault();
                history.back();
              }
            }}
          >
            <ArrowLeft />
            Retour
          </a>
        </Button>
        <div>
          <h1>Profil utilisateur</h1>
          <small>
            Informations du compte, vérification et accès administratifs
          </small>
        </div>
      </div>
      <div className="users-body">
        <div className="profile-heading">
          <h2>{user.name}</h2>
          <Verification user={user} />
        </div>
        <div className="profile-grid">
          <ProfileFacts user={user} />
          <Card className="profile-actions">
            <h2>{merchant ? "Vérification du dossier" : "Suivi du profil"}</h2>
            <p>
              {merchant
                ? "Identité et activité reçues. Les pièces et décisions détaillées sont gérées dans Inscriptions & Dossiers."
                : user.role === "rider"
                  ? "La disponibilité, les missions affectées et la rémunération forfaitaire sont gérées dans leurs modules respectifs."
                  : "Les commandes et livraisons sont suivies dans leurs modules respectifs."}
            </p>
            {merchant && can("kyc.read") && (
              <a className="profile-link" href={"#/inscriptions/" + user.id}>
                Voir le dossier
              </a>
            )}
            {permitted(user, "request", can) ? (
              <DecisionDialog user={user} kind="request" confirm={confirm} />
            ) : (
              <b role="status">
                {user.check === "requested"
                  ? "Demande de complément enregistrée en simulation."
                  : user.check === "verified"
                    ? "Dossier validé. Coordonnées de règlement à vérifier."
                    : "Aucune vérification complémentaire demandée ici"}
              </b>
            )}
          </Card>
          <Card className="profile-actions">
            <h2>Sécurité & blocage</h2>
            <p>
              Une suspension coupe les nouveaux accès. Les commandes, les
              paiements et les fonds déjà enregistrés restent suivis séparément.
            </p>
            {permitted(user, "suspend", can) ? (
              <DecisionDialog user={user} kind="suspend" confirm={confirm} />
            ) : (
              <b role="status">
                {user.status === "suspended"
                  ? "Compte suspendu en simulation."
                  : "Consultation seule"}
              </b>
            )}
          </Card>
        </div>
        <div className="profile-audit">
          <h3>Permissions administratives et journal d’audit</h3>
          <small>
            Les demandes de documents et suspensions exigent une justification,
            une autorisation côté serveur et une journalisation de l’acteur, de
            la date et de la décision.
          </small>
          {can("audit.read") &&
            events
              .filter((e) => !e.documentId)
              .map((e, i) => (
                <p key={i}>
                  <strong>
                    {decisionLabels[e.kind]} · {e.actor} ·{" "}
                    {new Date(e.at).toLocaleString("fr-FR", {
                      timeZone: "Africa/Kinshasa",
                    })}
                  </strong>
                  <br />
                  {e.reason}
                </p>
              ))}
        </div>
      </div>
    </div>
  );
}
