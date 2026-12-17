import { Fragment } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { Documents } from "../components/Documents";
import { ReviewActions } from "../components/ReviewActions";
import { StatusBadge } from "../components/StatusBadge";
import {
  dateLabel,
  statuses,
  type FileView,
  type Decide,
} from "../model/review";
export function DossierPage({
  file,
  can,
  decide,
}: {
  file: FileView;
  can: (key: string) => boolean;
  decide: Decide;
}) {
  const date = dateLabel(file.day),
    status = statuses[file.status];
  const facts = file.facts ?? [
    ["Demandeur", file.name],
    ["Profil", file.role],
    ["Réception", date],
    ["État", status],
  ];
  return (
    <div className="kyc">
      <div className="kyc-head">
        <Button variant="ghost" asChild>
          <a
            className="kyc-link"
            href="#/inscriptions"
            onClick={(e) => {
              if (
                history.state?.fromKyc &&
                !e.ctrlKey &&
                !e.metaKey &&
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
          <h1>Détail du dossier</h1>
          <small>
            Examen des informations et des justificatifs du demandeur
          </small>
        </div>
      </div>
      <div className="kyc-body dossier">
        <div className="kyc-title">
          <h2>{file.name}</h2>
          <StatusBadge status={file.status} />
        </div>
        <div className="kyc-summary">
          {[
            ["Profil", file.role],
            ["Reçu le", date],
            ["Statut", status],
          ].map(([key, value]) => (
            <Card key={key}>
              <small>{key}</small>
              <b>{value}</b>
            </Card>
          ))}
        </div>
        <div className="dossier-grid">
          <Card>
            <h3>
              {file.facts && file.role === "Producteur"
                ? "Informations de l’exploitation"
                : "Informations disponibles"}
            </h3>
            <dl>
              {facts.map(([k, v]) => (
                <Fragment key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </Fragment>
              ))}
            </dl>
          </Card>
          <Documents file={file} can={can} decide={decide} />
        </div>
        {file.profileId && can("users.read") && (
          <Button asChild variant="outline">
            <a href={"#/utilisateurs/" + file.profileId}>Consulter le profil</a>
          </Button>
        )}
        <ReviewActions file={file} can={can} decide={decide} />
        <small>
          Simulation · Aucune modification réelle du compte ni transmission de
          document.
        </small>
      </div>
    </div>
  );
}
