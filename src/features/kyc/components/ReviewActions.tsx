import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { DecisionDialog } from "../../../shared/accounts/DecisionDialog";
import {
  complete,
  permitted,
  type FileView,
  type Decide,
} from "../model/review";
export function ReviewActions({
  file,
  can,
  decide,
}: {
  file: FileView;
  can: (key: string) => boolean;
  decide: Decide;
}) {
  const [details, show] = useState(false);
  const missing = file.documents.find((d) => !d.received);
  const ready = complete(file);
  const target = file.name + " · " + file.role;
  if (file.status !== "pending")
    return (
      <>
        <div className="kyc-notice" role="status">
          <h3>Contrôle préalable</h3>
          {file.status === "approved"
            ? "Toute suspension d’un compte validé nécessite un motif et un droit administratif adapté."
            : file.status === "requested"
              ? "En attente d’une nouvelle soumission du demandeur."
              : file.status === "rejected"
                ? "Dossier rejeté. Une nouvelle soumission est nécessaire."
                : "Compte suspendu. Les opérations antérieures restent suivies séparément."}
        </div>
        <Card className="kyc-actions">
          <h3>Actions et statut administratif</h3>
          {permitted(file, can, "suspend") ? (
            <div className="kyc-suspend">
              <DecisionDialog
                target={target}
                role={file.role}
                kind="suspend"
                trigger="Suspendre le compte"
                confirm={(reason) => decide("suspend", reason)}
              />
              <small>
                Suspendre requiert un motif explicite et une validation.
              </small>
            </div>
          ) : (
            <small>Consultation seule</small>
          )}
        </Card>
      </>
    );
  return (
    <>
      {!ready ? (
        <div className="kyc-warning">
          <TriangleAlert />
          <div>
            <b>
              {missing
                ? "Approbation indisponible — " +
                  missing.label.toLowerCase() +
                  " manquante"
                : "Approbation indisponible — pièces à vérifier"}
            </b>
            <small>
              {missing
                ? "Demander le complément et vérifier les pièces avant toute activation."
                : "Vérifiez chaque pièce reçue avant toute décision d’approbation."}
            </small>
            {details && (
              <p>
                Toutes les pièces obligatoires doivent être présentes et chaque
                pièce déposée doit être approuvée. La validation du dossier ne
                valide pas le compte de versement.
              </p>
            )}
          </div>
          <Button
            variant="outline"
            aria-expanded={details}
            onClick={() => show(!details)}
          >
            {details ? "Masquer" : "Voir les conditions"}
          </Button>
        </div>
      ) : (
        <div className="kyc-notice">
          Toutes les pièces ont été approuvées. La décision finale reste à
          confirmer.
        </div>
      )}
      <Card className="kyc-actions">
        <h3>Actions sur le dossier</h3>
        {can("kyc.review") ? (
          <div className="kyc-buttons">
            <DecisionDialog
              disabled={!permitted(file, can, "approve")}
              role={file.role}
              target={target}
              kind="approve"
              trigger={ready ? "Approuver" : "Approuver · Indisponible"}
              confirm={(reason) => decide("approve", reason)}
            />
            <DecisionDialog
              role={file.role}
              target={target}
              kind="request"
              trigger="Demander des informations"
              initial={missing ? missing.label + " manquante." : ""}
              confirm={(reason) => decide("request", reason)}
            />
            <DecisionDialog
              role={file.role}
              target={target}
              kind="reject"
              trigger="Rejeter"
              confirm={(reason) => decide("reject", reason)}
            />
            <Button disabled>Suspendre · Indisponible</Button>
          </div>
        ) : (
          <small>Consultation seule</small>
        )}
      </Card>
    </>
  );
}
