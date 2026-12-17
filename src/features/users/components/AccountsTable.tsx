import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "../../../shared/ui/button";
import { DataTable } from "../../../shared/ui/data-table";
import { roles, statuses, type Profile } from "../model/accounts";
import { Verification } from "./Verification";
const columns: ColumnDef<Profile>[] = [
  {
    header: "Utilisateur",
    accessorKey: "name",
    cell: ({ row }) => <strong>{row.original.name}</strong>,
  },
  {
    header: "Rôle / commune",
    accessorFn: (user) => roles[user.role] + " · " + user.commune,
  },
  { header: "Téléphone", accessorKey: "phone" },
  {
    header: "Vérification",
    cell: ({ row }) => <Verification user={row.original} />,
  },
  {
    header: "Compte",
    cell: ({ row }) => (
      <span className={"user-badge " + row.original.status}>
        {statuses[row.original.status]}
      </span>
    ),
  },
  {
    header: "Actions",
    cell: ({ row }) => (
      <Button asChild variant="ghost">
        <a
          data-profile={row.original.id}
          className="profile-link"
          href={"#/utilisateurs/" + row.original.id}
        >
          Voir le profil
        </a>
      </Button>
    ),
  },
];
export function AccountsTable({ rows }: { rows: Profile[] }) {
  return (
    <DataTable
      caption="Utilisateurs"
      columns={columns}
      data={rows}
      empty={<div className="users-empty">Aucun utilisateur trouvé.</div>}
    />
  );
}
