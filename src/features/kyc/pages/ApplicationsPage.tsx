import { useRef, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { DataTable } from "../../../shared/ui/data-table";
import { Pagination } from "../../../shared/ui/pagination";
import { Filters } from "../components/Filters";
import { StatusBadge } from "../components/StatusBadge";
import { register, initial, dateLabel, type FileView } from "../model/review";
const metrics = [
  ["pending", "En attente"],
  ["approved", "Validés"],
  ["rejected", "Rejetés"],
  ["suspended", "Suspendus"],
];
const columns: ColumnDef<FileView>[] = [
  {
    header: "Demandeur",
    accessorKey: "name",
    cell: ({ row }) => <b>{row.original.name}</b>,
  },
  { header: "Profil", accessorKey: "role" },
  { header: "Reçu le", accessorFn: (f) => dateLabel(f.day) },
  {
    header: "Statut",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    header: "Actions",
    cell: ({ row }) => (
      <Button asChild variant="ghost">
        <a
          className="kyc-link"
          data-file={row.original.id}
          href={"#/inscriptions/" + row.original.id}
        >
          {row.original.status === "pending" ? "Examiner" : "Voir"}
        </a>
      </Button>
    ),
  },
];
export function ApplicationsPage({
  files,
  day,
}: {
  files: FileView[];
  day: string;
}) {
  const [filters, set] = useState(initial);
  const { rows, total, count, page } = register(files, filters, day);
  const panel = useRef<HTMLDivElement>(null);
  return (
    <div className="kyc">
      <div className="kyc-head">
        <div>
          <h1>Inscriptions & dossiers</h1>
          <small>
            Validation des producteurs, grossistes et pièces justificatives
          </small>
        </div>
      </div>
      <div className="kyc-body">
        <div className="kyc-metrics">
          {metrics.map(([id, label]) => (
            <Card key={id}>
              <i className={id} />
              {label}
              <b>{files.filter((f) => f.status === id).length}</b>
            </Card>
          ))}
        </div>
        <h2>Demandes d’inscription</h2>
        <small aria-live="polite">
          {count} dossier{count === 1 ? "" : "s"}
        </small>
        <Filters filters={filters} set={set} />
        <Card ref={panel} className="kyc-table">
          <h3>Dossiers reçus</h3>
          <DataTable
            data={rows}
            caption="Dossiers reçus"
            columns={columns}
            empty="Aucun dossier trouvé."
          />
          <div className="kyc-footer">
            <span>
              {count} résultat{count === 1 ? "" : "s"}
            </span>
            <Pagination
              alwaysVisible
              page={page}
              total={total}
              onChange={(n) => {
                set({ ...filters, page: n });
                panel.current?.scrollIntoView({ block: "start" });
              }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
