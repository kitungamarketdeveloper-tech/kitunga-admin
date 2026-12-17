import { ArrowRight } from "lucide-react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
import { labels, duration } from "../../../shared/orders/mission";
import { formatRate } from "../../../shared/rider-pay/policy";
import { MissionStatus } from "../components/MissionStatus";
import type { Row } from "../model/eligibility";
export function PayDetailsPage({
  row,
  readMission,
}: {
  row: Row;
  readMission: boolean;
}) {
  const { order: o, applicable, approval, status, checks } = row;
  const base = "#/remunerations/" + o.reference;
  return (
    <div className="rp-details">
      <div className="ds-row">
        <h2 className="ds-ref">
          {readMission ? (
            <a href={"#/missions/" + o.reference}>#{o.reference}</a>
          ) : (
            "#" + o.reference
          )}
        </h2>
        <MissionStatus order={o} />
      </div>
      <FinanceMetrics
        items={[
          ["Livreur", o.mission.rider],
          ["Itinéraire", o.origin + " → " + o.commune],
          ["Durée", duration(o)],
        ]}
      />
      <div className="ds-grid">
        <Card>
          <h3>Calcul du droit au forfait</h3>
          <dl>
            <dt>Mode de rémunération</dt>
            <dd>Montant fixe par livraison</dd>
            <dt>Forfait contractuel</dt>
            <dd>
              {applicable ? (
                formatRate(applicable)
              ) : (
                <span className="rp-missing">
                  Non communiqué · à configurer
                </span>
              )}
            </dd>
            <dt>Statut de mission</dt>
            <dd>{labels[o.mission.status]}</dd>
            <dt>Éligibilité</dt>
            <dd>{status}</dd>
          </dl>
        </Card>
        <Card>
          <h3>Règlement par l’administrateur</h3>
          <div className={"ds-note" + (approval ? "" : " warning")}>
            <small>Montant dû / payable</small>
            <strong>
              {approval ? formatRate(approval.rate) : "Indéterminé"}
            </strong>
          </div>
          <p>Aucun paiement documenté.</p>
          <small>
            Le paiement exige un ordre administratif documenté, puis une preuve
            de règlement.
          </small>
        </Card>
      </div>
      <Card className="rp-proof">
        <h3>Vérification préalable à tout règlement</h3>
        <p>
          {checks[0].detail}. {checks[1].detail}.
        </p>
        <div className={"ds-note" + (row.eligible ? "" : " warning")}>
          {row.eligible
            ? "Contrôles préalables satisfaits. Le versement reste distinct de la validation du droit."
            : "Vérifier la remise, l’absence de litige et le forfait applicable avant de reconnaître une somme due."}
        </div>
      </Card>
      <div className="rp-actions">
        <Button asChild>
          <a className="rp-primary" href={base + "/controle"}>
            Vérifier l’éligibilité
          </a>
        </Button>
        <Button asChild>
          <a href={base + "/politique"}>
            Consulter la politique du forfait <ArrowRight />
          </a>
        </Button>
      </div>
    </div>
  );
}
