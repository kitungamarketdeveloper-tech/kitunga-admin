import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Input } from "../../../shared/ui/input";
import { DataTable } from "../../../shared/ui/data-table";
import { formatAmount, type RecentOrder } from "../model/snapshot";

const preparationLabels: Record<string, string> = {
  PENDING: "En attente", PREPARING: "En préparation", READY: "Prête",
};
const deliveryLabels: Record<string, string> = {
  UNASSIGNED: "Non affectée", ASSIGNED: "Affectée", PICKED_UP: "Collectée",
  IN_TRANSIT: "En livraison", DELIVERED: "Livrée", BLOCKED: "Bloquée",
};
const columns: ColumnDef<RecentOrder>[] = [
  { header: "Référence", accessorKey: "reference" },
  { header: "Acheteur", accessorKey: "buyer", cell: ({ row }) => row.original.buyer ?? "—" },
  { header: "Montant", accessorKey: "total", cell: ({ row }) => formatAmount(row.original.total, row.original.currency) },
  { header: "Préparation", accessorKey: "preparation", cell: ({ row }) => preparationLabels[row.original.preparation] ?? row.original.preparation },
  { header: "Livraison", accessorKey: "delivery", cell: ({ row }) => {
    const status = row.original.delivery;
    return status === null ? "—" : deliveryLabels[status] ?? status;
  } },
  { header: "Actions", id: "actions", cell: ({ row }) => <Button variant="ghost" asChild><a data-order={row.original.reference} href={"#/commandes/" + row.original.reference + "?from=accueil"}>Voir détail</a></Button> },
];
export function LiveRecentOrders({ orders, canOrders }: { orders: RecentOrder[]; canOrders: boolean }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLocaleLowerCase("fr").replace(/^#/, "");
  const rows = orders.filter(row => [row.reference, row.buyer ?? ""]
    .some(value => value.toLocaleLowerCase("fr").includes(term)));
  return (
    <Card className="recent">
      <div className="recent-title">
        <div><h3>Commandes récentes</h3><small>10 dernières commandes payées sur la période, au maximum</small></div>
        <Input type="search" aria-label="Rechercher une commande récente" placeholder="Référence ou acheteur" value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      <DataTable columns={canOrders ? columns : columns.filter(c => c.id !== "actions")} data={rows} caption="Commandes récentes"
        empty={<p>{query ? "Aucun résultat pour cette recherche." : "Aucune commande payée sur cette période."}</p>} />
    </Card>
  );
}
