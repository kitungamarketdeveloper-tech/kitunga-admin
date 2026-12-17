import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "../../../shared/ui/data-table";
import { StatusBadge } from "../../../shared/ui/status-badge";
import { Button } from "../../../shared/ui/button";
import { checkoutStates, formatAmount, formatDate, type Checkout } from "../model/live";

const columns: ColumnDef<Checkout>[] = [
  { header: "Référence", accessorKey: "reference", cell: ({ row }) => <strong>#{row.original.reference}</strong> },
  { header: "Commandes producteur", id: "orders", cell: ({ row }) => row.original.orders.map(o => o.reference).join(", ") },
  { header: "Montant total", id: "total", cell: ({ row }) => formatAmount(row.original.totalAmount, row.original.currency) },
  { header: "Statut", accessorKey: "status", cell: ({ row }) => <StatusBadge label={checkoutStates[row.original.status] ?? row.original.status} tone={row.original.status==="COMPLETED"?"success":row.original.status==="CANCELLED"||row.original.status==="EXPIRED"?"neutral":row.original.status==="PAID_ESCROW"?"info":"warning"}/> },
  { header: "Créée le", accessorKey: "createdAt", cell: ({ row }) => formatDate(row.original.createdAt) },
  { header: "Actions", id: "actions", cell: ({ row }) => <Button variant="ghost" asChild>
    <a className="order-link" data-order={row.original.reference} href={"#/commandes/" + row.original.reference}>Voir détail</a>
  </Button> },
];
export function LiveOrderTable({ rows }: { rows: Checkout[] }) {
  return <DataTable caption="Commandes groupées" data={rows} columns={columns}
    empty={<p>Aucune commande correspondant aux filtres.</p>} />;
}
