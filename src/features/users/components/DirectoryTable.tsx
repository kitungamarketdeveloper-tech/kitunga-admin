import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "../../../shared/ui/data-table";
import { StatusBadge } from "../../../shared/ui/status-badge";
import { Button } from "../../../shared/ui/button";
import { date, roles, statuses, userName, type DirectoryUser } from "../model/directory";
const columns: ColumnDef<DirectoryUser>[] = [
 { header: "Utilisateur", accessorFn: userName, cell: ({ row }) => <strong>{userName(row.original)}</strong> },
 { header: "Profil", accessorKey: "role", cell: ({ row }) => roles[row.original.role] },
 { header: "Téléphone", accessorKey: "phone" },
 { header: "Compte", accessorKey: "status", cell: ({ row }) => <StatusBadge label={statuses[row.original.status]} tone={row.original.status==="ACTIVE"?"success":row.original.status==="SUSPENDED"?"danger":"warning"}/> },
 { header: "Dernière activité", accessorKey: "lastActivityAt", cell: ({ row }) => date(row.original.lastActivityAt) },
 { header: "Actions", id: "actions", cell: ({ row }) => <Button variant="ghost" asChild><a className="profile-link" data-profile={row.original.id} href={"#/utilisateurs/" + row.original.id}>Voir le profil</a></Button> },
];
export function DirectoryTable({ rows }: { rows: DirectoryUser[] }) {
 return <DataTable caption="Utilisateurs" data={rows} columns={columns} empty={<p className="users-empty">Aucun utilisateur trouvé.</p>} />;
}
