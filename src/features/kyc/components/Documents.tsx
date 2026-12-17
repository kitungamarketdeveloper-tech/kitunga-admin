import { useState } from "react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { DecisionDialog } from "../../../shared/accounts/DecisionDialog";
import { decisionLabels } from "../../../shared/accounts/decisions";
import {
  permitted,
  review,
  statuses,
  type FileView,
  type Decide,
} from "../model/review";
export function Documents({
  file,
  can,
  decide,
}: {
  file: FileView;
  can: (key: string) => boolean;
  decide: Decide;
}) {
  const [opened, open] = useState("");
  const documents = file.documents;
  return (
    <Card className="proofs">
      <h3>
        {documents.length ? "Documents justificatifs" : "Pièces et traçabilité"}
      </h3>
      <small>
        {documents.length
          ? "État déclaré du dossier."
          : "Documents justificatifs non disponibles."}
      </small>
      {documents.map((doc) => {
        const state = review(file, doc.id);
        const label = !doc.received
          ? "Manquant"
          : state === "approve"
            ? "Approuvé"
            : state === "reject"
              ? "Rejeté"
              : "Reçu";
        return (
          <div
            className={"proof " + (!doc.received ? "missing" : "")}
            key={doc.id}
          >
            <div>
              <b>{doc.label}</b>
              <span className={state}>{label}</span>
              <Button
                variant="ghost"
                disabled={!doc.received}
                aria-expanded={opened === doc.id}
                onClick={() => open(opened === doc.id ? "" : doc.id)}
              >
                {!doc.received
                  ? "Absent"
                  : opened === doc.id
                    ? "Fermer"
                    : "Voir"}
              </Button>
            </div>
            {opened === doc.id && (
              <div className="proof-review">
                <p>{doc.description} Simulation sans fichier personnel.</p>
                {(["approve", "reject"] as const).map(
                  (kind) =>
                    permitted(file, can, kind, doc.id) && (
                      <DecisionDialog
                        document
                        key={kind}
                        target={file.name + " · " + doc.label}
                        role={file.role}
                        kind={kind}
                        trigger={
                          kind === "approve"
                            ? "Approuver la pièce"
                            : "Rejeter la pièce"
                        }
                        confirm={(reason) => decide(kind, reason, doc.id)}
                      />
                    ),
                )}
              </div>
            )}
          </div>
        );
      })}
      {!documents.length && (
        <div className="kyc-history">
          <b>Dossier {statuses[file.status].toLowerCase()}.</b>
          {can("audit.read") && file.history && <p>{file.history}</p>}
        </div>
      )}
      {can("audit.read") &&
        file.events.map((event, i) => (
          <div className="kyc-history" key={i}>
            <b>
              {decisionLabels[event.kind]} ·{" "}
              {documents.find((d) => d.id === event.documentId)?.label ??
                "Dossier"}
            </b>
            <small>
              {event.actor} ·{" "}
              {new Date(event.at).toLocaleString("fr-FR", {
                timeZone: "Africa/Kinshasa",
              })}
            </small>
            {event.reason}
          </div>
        ))}
    </Card>
  );
}
