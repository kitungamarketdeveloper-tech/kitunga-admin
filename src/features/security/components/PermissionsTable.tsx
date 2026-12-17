import { Check, Minus } from "lucide-react";
import { DataTable } from "../../../shared/ui/data-table";
import type { Matrix } from "../model/types";
function mark(ok: boolean) {
  return (
    <span
      className={"au-mark" + (ok ? " yes" : "")}
      role="img"
      aria-label={ok ? "Oui" : "Non"}
    >
      {ok ? <Check size={15} /> : <Minus size={14} />}
    </span>
  );
}
export function PermissionsTable({ data }: { data: Matrix }) {
  return (
    <DataTable
      data={data.rows}
      caption="Rôles et droits métier de référence"
      empty="Aucune permission disponible."
      columns={[
        { header: "Permission", accessorKey: "label" },
        ...data.roles.map((r) => ({
          header: r.label,
          id: r.code,
          cell: ({ row }: { row: { original: Matrix["rows"][number] } }) =>
            mark(row.original.roles.includes(r.code)),
        })),
        {
          header: "Mes droits",
          cell: ({ row }) => mark(row.original.grantedToCurrentAdmin),
        },
      ]}
    />
  );
}
