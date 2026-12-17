import { ShoppingBag } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "../../../shared/ui/data-table";
import { Button } from "../../../shared/ui/button";
import { money, type Order } from "../../../shared/orders/orders";
import { dateLabel } from "../model/register";
import { OrderStatus } from "./OrderStatus";
const columns: ColumnDef<Order>[] = [
  {
    header: "Référence",
    accessorKey: "reference",
    cell: ({ row }) => <strong>#{row.original.reference}</strong>,
  },
  {
    header: "Client / producteur",
    accessorKey: "buyer",
    cell: ({ row }) => row.original.buyer + " / " + row.original.producer,
  },
  {
    header: "Montant",
    accessorKey: "amount",
    cell: ({ row }) => <b>{money(row.original.amount)}</b>,
  },
  {
    header: "Statut",
    accessorKey: "state",
    cell: ({ row }) => <OrderStatus state={row.original.state} />,
  },
  {
    header: "Dernière mise à jour",
    accessorKey: "day",
    cell: ({ row }) => dateLabel(row.original.day) + " · " + row.original.time,
  },
  {
    header: "Actions",
    id: "actions",
    cell: ({ row }) => (
      <Button variant="ghost" asChild>
        <a
          className="order-link"
          data-order={row.original.reference}
          href={"#/commandes/" + row.original.reference}
        >
          Voir détail
        </a>
      </Button>
    ),
  },
];
export function OrderTable({ rows }: { rows: Order[] }) {
  return (
    <DataTable
      caption="Commandes"
      data={rows}
      columns={columns}
      empty={
        <div className="order-empty">
          <ShoppingBag />
          <h3>Aucune commande trouvée</h3>Modifiez les filtres ou revenez à
          toutes les commandes.
        </div>
      }
    />
  );
}
