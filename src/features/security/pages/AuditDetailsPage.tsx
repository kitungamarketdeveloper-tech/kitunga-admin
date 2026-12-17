import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
import { message, statusOf } from "../../../shared/api/errors";
import {
  actor,
  target,
  reason,
  stamp,
  describe,
  resource,
  change,
} from "../model/audit";
import { securityApi } from "../api/securityApi";
import { Badge } from "../components/Badge";
export function AuditDetailsPage({
  id,
  can,
}: {
  id: string;
  can: (key: string) => boolean;
}) {
  const { currentData: e, error, refetch } = securityApi.useEventQuery(id);
  if (error)
    return (
      <p role="alert">
        {statusOf(error) === 404 ? "Événement introuvable." : message(error)}{" "}
        <Button onClick={() => refetch()}>Réessayer</Button>
      </p>
    );
  if (!e) return <p role="status">Chargement de l’événement…</p>;
  const d = e.details;
  return (
    <div className="au-detail">
      <div className="ds-row">
        <h2>{describe(e)}</h2>
        <Badge category={e.category} />
      </div>
      <FinanceMetrics
        items={[
          ["Administrateur", actor(e)],
          ["Horodatage", stamp(e.createdAt, true)],
          ["Type de ressource", resource(e)],
        ]}
      />
      <div className="ds-grid">
        <Card>
          <h3>Informations consignées</h3>
          <dl>
            <dt>Cible</dt>
            <dd>{target(e)}</dd>
            <dt>Action</dt>
            <dd>{describe(e)}</dd>
            <dt>Motif / détail</dt>
            <dd>{reason(e)}</dd>
            {(["before", "after"] as const).map(
              (k) =>
                d[k] !== undefined && (
                  <div className="au-pair" key={k}>
                    <dt>{k === "before" ? "Avant" : "Après"}</dt>
                    <dd>{change(d[k])}</dd>
                  </div>
                ),
            )}
          </dl>
          <p>Référence de l’événement · {e.id}</p>
        </Card>
        <Card>
          <h3>Périmètre de traçabilité</h3>
          <div className={"ds-note" + (d.documentId ? "" : " warning")}>
            <b>
              {d.documentId
                ? "Référence de preuve"
                : "Preuve jointe non disponible"}
            </b>
            <small>
              {d.documentId || "Aucun identifiant de document communiqué."}
            </small>
          </div>
          <small>Modification des données du journal interdite.</small>
          <p>
            {d.requestId
              ? "Dossier · " + d.requestId
              : "Code action · " + e.action}
          </p>
        </Card>
      </div>
      <Card className="au-trace">
        <h3>Contrôles de traçabilité</h3>
        <p>
          Vérifier la référence, l’acteur, la cible, l’heure et le motif avant
          toute intervention sur le dossier lié.
        </p>
        <div className="ds-note">
          Les références et les preuves d’audit doivent rester consultables.
        </div>
      </Card>
      <div className="au-actions">
        {e.action.startsWith("KYC_") && can("kyc.read") && (
          <Button asChild>
            <a href="#/inscriptions" className="au-primary">
              Ouvrir le module des dossiers <ArrowUpRight />
            </a>
          </Button>
        )}
        {can("users.read") && (
          <Button asChild>
            <a href="#/roles">
              Examiner les autorisations <ArrowRight />
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
