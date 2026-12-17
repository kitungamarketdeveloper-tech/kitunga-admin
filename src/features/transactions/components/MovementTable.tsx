import { useState } from "react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { DataTable } from "../../../shared/ui/data-table";
import { Pagination } from "../../../shared/ui/pagination";
import { money } from "../../../shared/orders/orders";
import { date, type Movement } from "../model/movements";
import { Result } from "./Result";
export function MovementTable({
  rows,
  title,
}: {
  rows: Movement[];
  title: string;
}) {
  const [page, set] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / 10));
  const current = Math.min(page, pages);
  return (
    <Card className="ds-table tx-table">
      <h3>{title}</h3>
      <DataTable
        caption={title}
        data={rows.slice((current - 1) * 10, current * 10)}
        empty="Aucun mouvement trouvé."
        columns={[
          {
            header: "Référence",
            cell: ({ row }) => (
              <Button asChild>
                <a href={"#/transactions/" + row.original.reference}>
                  {row.original.reference}
                </a>
              </Button>
            ),
          },
          {
            header: "Bénéficiaire / réseau",
            cell: ({ row: { original: m } }) =>
              m.beneficiary + " · " + m.network,
          },
          {
            header: "Montant",
            cell: ({ row }) => <b>{money(row.original.amount)}</b>,
          },
          {
            header: "Type",
            cell: ({ row }) =>
              row.original.kind === "payout" ? "Payout" : "Remboursement",
          },
          {
            header: "Résultat financier",
            cell: ({ row }) => <Result status={row.original.status} />,
          },
          { header: "Date", cell: ({ row }) => date(row.original) },
        ]}
      />
      <div className="ds-row">
        {rows.length} mouvement{rows.length !== 1 ? "s" : ""} · Page {current} /{" "}
        {pages}
        <Pagination alwaysVisible page={current} total={pages} onChange={set} />
      </div>
    </Card>
  );
}
