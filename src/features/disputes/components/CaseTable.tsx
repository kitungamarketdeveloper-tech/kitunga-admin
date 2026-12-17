import { useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Pagination } from "../../../shared/ui/pagination";
import { DataTable } from "../../../shared/ui/data-table";
import { money } from "../../../shared/orders/orders";
import { opening, date, type FileRow } from "../model/cases";
export function Status({ blocked }: { blocked: boolean }) {
  return (
    <span className={"ds-badge" + (blocked ? " blocked" : "")}>
      ●　{blocked ? "Bloquée" : "En litige"}
    </span>
  );
}
export function CaseTable({
  rows,
  funds = false,
  readOrder,
}: {
  rows: FileRow[];
  funds?: boolean;
  readOrder: boolean;
}) {
  const [current, go] = useState(1),
    pages = Math.max(1, Math.ceil(rows.length / 10)),
    page = Math.min(pages, current);
  return (
    <Card className="ds-table">
      <h3>
        Litiges & fonds protégés
        <small>
          {rows.length} cas{" "}
          {rows.length > 0 &&
            " · " +
              date(rows[0].order.day) +
              " " +
              rows[0].order.day.slice(0, 4)}
        </small>
      </h3>
      <DataTable
        data={rows.slice((page - 1) * 10, page * 10)}
        caption="Litiges et fonds protégés"
        empty="Aucun dossier trouvé."
        columns={[
          {
            header: "Commande",
            cell: ({
              row: {
                original: { order: o },
              },
            }) =>
              readOrder ? (
                <a href={"#/commandes/" + o.reference}>#{o.reference}</a>
              ) : (
                "#" + o.reference
              ),
          },
          { header: "Signalement", accessorKey: "report" },
          {
            header: "Montant retenu",
            cell: ({ row }) => money(row.original.order.held),
          },
          {
            header: "Statut",
            cell: ({ row }) => <Status blocked={row.original.blocked} />,
          },
          {
            header: "Ouverture",
            cell: ({ row }) => opening(row.original.order),
          },
          {
            header: "Actions",
            cell: ({ row }) => (
              <Button asChild>
                <a
                  href={
                    "#/litiges/" +
                    row.original.order.reference +
                    (funds ? "?from=fonds" : "")
                  }
                >
                  Examiner
                </a>
              </Button>
            ),
          },
        ]}
      />
      <div className="ds-row">
        {rows.length} dossier{rows.length !== 1 ? "s" : ""} · Page {page} /{" "}
        {pages}
        <Pagination page={page} total={pages} alwaysVisible onChange={go} />
      </div>
    </Card>
  );
}
