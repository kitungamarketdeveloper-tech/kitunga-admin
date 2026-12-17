import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "../../../shared/ui/data-table";
import { Button } from "../../../shared/ui/button";
import { duration, labels, type Mission } from "../model/dispatch";
const columns: ColumnDef<Mission>[] = [
  {
    header: "Mission",
    accessorKey: "reference",
    cell: ({ row }) => <strong>#{row.original.reference}</strong>,
  },
  { header: "Livreur", accessorFn: (o) => o.mission.rider },
  {
    header: "Collecte → livraison",
    accessorFn: (o) => o.origin + " → " + o.commune,
  },
  {
    header: "État",
    cell: ({ row }) => (
      <span className={"mission-tag " + row.original.mission.status}>
        {labels[row.original.mission.status]}
      </span>
    ),
  },
  { header: "Durée", accessorFn: duration },
  {
    header: "Actions",
    cell: ({ row }) => (
      <Button asChild variant="ghost">
        <a
          className="mission-link"
          href={"#/missions/" + row.original.reference}
        >
          Voir mission
        </a>
      </Button>
    ),
  },
];
export function MissionTable({ rows }: { rows: Mission[] }) {
  return (
    <DataTable
      data={rows}
      columns={columns}
      caption="Missions"
      empty="Aucune mission à afficher."
    />
  );
}
