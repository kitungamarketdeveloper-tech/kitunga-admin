import { useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Pagination } from "../../../shared/ui/pagination";
import { DataTable } from "../../../shared/ui/data-table";
import { formatRate } from "../../../shared/rider-pay/policy";
import { MissionStatus } from "./MissionStatus";
import type { Row } from "../model/eligibility";
export function PayTable({
  rows,
  rights = false,
}: {
  rows: Row[];
  rights?: boolean;
}) {
  const [page, go] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / 10)),
    current = Math.min(page, pages);
  const title = rights
    ? "Droits validés en attente de paiement"
    : "Missions & rémunération fixe";
  return (
    <Card className="ds-table rp-table">
      <h3>
        {title}
        <small>
          {rights
            ? "Aucun versement exécuté"
            : rows.some((r) => r.applicable)
              ? "Tarif conservé par mission"
              : "Missions · forfait non fourni"}
        </small>
      </h3>
      <DataTable
        caption={title}
        data={rows.slice((current - 1) * 10, current * 10)}
        empty={
          rights ? "Aucun droit validé à payer." : "Aucune mission trouvée."
        }
        columns={[
          {
            header: "Mission",
            cell: ({ row }) => <strong>#{row.original.order.reference}</strong>,
          },
          {
            header: "Livreur",
            cell: ({ row }) => row.original.order.mission.rider,
          },
          {
            header: "Itinéraire",
            cell: ({
              row: {
                original: { order: o },
              },
            }) => o.origin + " → " + o.commune,
          },
          {
            header: "État mission",
            cell: ({ row }) => <MissionStatus order={row.original.order} />,
          },
          {
            header: "Forfait fixe",
            cell: ({ row }) =>
              row.original.applicable ? (
                formatRate(row.original.applicable)
              ) : (
                <span className="rp-missing">À configurer</span>
              ),
          },
          { header: "Éligibilité", accessorKey: "status" },
          {
            header: "Actions",
            cell: ({ row }) => (
              <Button asChild>
                <a href={"#/remunerations/" + row.original.order.reference}>
                  Voir
                </a>
              </Button>
            ),
          },
        ]}
      />
      <div className="ds-row">
        {rows.length} mission{rows.length !== 1 ? "s" : ""} · Page {current} /{" "}
        {pages}
        <Pagination alwaysVisible page={current} total={pages} onChange={go} />
      </div>
    </Card>
  );
}
