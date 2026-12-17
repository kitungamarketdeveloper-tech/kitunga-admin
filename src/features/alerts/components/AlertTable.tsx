import { useState } from "react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { DataTable } from "../../../shared/ui/data-table";
import { Pagination } from "../../../shared/ui/pagination";
import { state, received, type Incident } from "../model/incidents";
import { Priority } from "./Priority";
export function AlertTable({ rows }: { rows: Incident[] }) {
  const [page, go] = useState(1);
  const total = Math.max(1, Math.ceil(rows.length / 10)),
    current = Math.min(page, total);
  return (
    <Card className="ds-table al-table">
      <h3>Alertes reçues</h3>
      <DataTable
        data={rows.slice((current - 1) * 10, current * 10)}
        empty="Aucune alerte trouvée."
        caption="Alertes reçues"
        columns={[
          {
            header: "Priorité",
            cell: ({ row }) => <Priority value={row.original.priority} />,
          },
          {
            header: "Événement",
            cell: ({ row: { original: i } }) => (
              <div>
                <b>{i.title}</b>
                {!!i.assignments.length && <small>{state(i)}</small>}
              </div>
            ),
          },
          { header: "Référence", accessorKey: "reference" },
          { header: "Responsable", accessorKey: "team" },
          { header: "Reçu à", cell: ({ row }) => received(row.original) },
          {
            header: "Action",
            cell: ({ row: { original: i } }) => (
              <Button asChild>
                <a href={"#/alertes/" + i.id}>
                  {i.resolution ? "Consulter" : "Examiner"}
                </a>
              </Button>
            ),
          },
        ]}
      />
      <div className="ds-row">
        {rows.length} alerte{rows.length !== 1 ? "s" : ""} · Page {current} /{" "}
        {total}
        <Pagination alwaysVisible page={current} total={total} onChange={go} />
      </div>
    </Card>
  );
}
