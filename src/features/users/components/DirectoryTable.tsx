import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "../../../shared/ui/data-table";
import { Button } from "../../../shared/ui/button";
import { date, roles, statuses, statusClass, userName, type DirectoryUser } from "../model/directory";
const columns: ColumnDef<DirectoryUser>[] = [
 { header: "Utilisateur", accessorFn: userName, cell: ({ row }) => <strong>{userName(row.original)}</strong> },
 { header: "Profil", accessorKey: "role", cell: ({ row }) => roles[row.original.role] },
 { header: "Téléphone", accessorKey: "phone" },
 { header: "Compte", accessorKey: "status", cell: ({ row }) => <span className={"user-badge " + statusClass(row.original.status)}>{statuses[row.original.status]}</span> },
 { header: "Dernière activité", accessorKey: "lastActivityAt", cell: ({ row }) => date(row.original.lastActivityAt) },
 { header: "Actions", id: "actions", cell: ({ row }) => <Button variant="ghost" asChild><a className="profile-link" data-profile={row.original.id} href={"#/utilisateurs/" + row.original.id}>Voir le profil</a></Button> },
];
export function DirectoryTable({ rows }: { rows: DirectoryUser[] }) {
 return <DataTable caption="Utilisateurs" data={rows} columns={columns} empty={<p className="users-empty">Aucun utilisateur trouvé.</p>} />;
}
