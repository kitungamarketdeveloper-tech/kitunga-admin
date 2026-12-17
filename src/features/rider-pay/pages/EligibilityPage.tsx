import { ArrowRight } from "lucide-react";
import { Card } from "../../../shared/ui/card";
import { DataTable } from "../../../shared/ui/data-table";
import { Button } from "../../../shared/ui/button";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
import { labels } from "../../../shared/orders/mission";
import { formatRate } from "../../../shared/rider-pay/policy";
import type { Row } from "../model/eligibility";
export function EligibilityPage({
  row,
  approve,
}: {
  row: Row;
  approve?: () => void;
}) {
  const { order: o, checks, applicable, eligible, approval } = row;
  return (
    <div className="rp-check">
      <h2>
        {o.mission.rider} · Mission #{o.reference}
      </h2>
      <FinanceMetrics
        items={[
          ["Mission", labels[o.mission.status]],
          ["Forfait", applicable ? formatRate(applicable) : "Non configuré"],
          ["Règlement", "Non documenté"],
        ]}
      />
      <Card className="rp-conditions">
        <h3>Conditions à vérifier avant validation du droit</h3>
        <DataTable
          caption="Vérification du droit"
          data={checks}
          empty="Aucun contrôle."
          columns={[
            { header: "Contrôle", accessorKey: "label" },
            { header: "Constat", accessorKey: "detail" },
            {
              header: "Résultat",
              cell: ({ row: { original: c } }) => (
                <span className={c.ok ? "rp-ok" : "rp-missing"}>
                  {c.ok ? "Observé" : c.action}
                </span>
              ),
            },
          ]}
        />
      </Card>
      <div className={"ds-note" + (eligible ? "" : " warning")} role="status">
        <b>
          {approval
            ? "Droit validé · en attente de règlement"
            : eligible
              ? "Mission éligible · validation requise"
              : "Droit non encore liquidable"}
        </b>
        <small>
          {eligible
            ? "Aucun versement effectué."
            : checks
                .slice(0, 4)
                .filter((c) => !c.ok)
                .map((c) => c.detail + ".")
                .join(" ")}
        </small>
      </div>
      <Button
        className="rp-primary"
        disabled={!eligible || !!approval || !approve}
        onClick={approve}
      >
        {approval
          ? "Droit validé"
          : !eligible
            ? "Validation indisponible · Vérifications requises"
            : approve
              ? "Valider le droit sans effectuer de paiement"
              : "Validation réservée à un agent habilité"}
      </Button>
      <Button asChild>
        <a href="#/remunerations/droits">
          Voir la liste des droits à payer <ArrowRight />
        </a>
      </Button>
    </div>
  );
}
