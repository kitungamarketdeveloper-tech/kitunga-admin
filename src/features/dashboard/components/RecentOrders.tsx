import { useState, useRef } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Search } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Input } from "../../../shared/ui/input";
import { Card } from "../../../shared/ui/card";
import { DataTable } from "../../../shared/ui/data-table";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Pagination } from "../../../shared/ui/pagination";
import {
  filterRows,
  inRange,
  money,
  states,
  type Order,
} from "../../../shared/orders/orders";
import { Period } from "./Period";
const size = 6;
export function RecentOrders({
  orders,
  day,
}: {
  orders: Order[];
  day: string;
}) {
  const [query, search] = useState(""),
    [state, select] = useState(""),
    [days, period] = useState(7),
    [page, turn] = useState(1);
  const filtered = filterRows(inRange(orders, day, days), query, state);
  const pages = Math.ceil(filtered.length / size);
  const current = Math.min(page, pages || 1);
  const rows = filtered.slice((current - 1) * size, current * size);
  const recent = useRef<HTMLDivElement>(null);
  function change(n = 1) {
    turn(n);
  }
  function reset() {
    search("");
    select("");
    period(7);
    change();
  }
  const columns: ColumnDef<Order>[] = [
    {
      header: "Référence",
      accessorKey: "reference",
      cell: ({ row }) => <strong>#{row.original.reference}</strong>,
    },
    { header: "Acheteur", accessorKey: "buyer" },
    {
      header: "Montant",
      accessorKey: "amount",
      cell: ({ row }) => money(row.original.amount),
    },
    {
      header: "Statut",
      accessorKey: "state",
      cell: ({ row }) => (
        <span className={"status " + row.original.state}>
          {states[row.original.state]}
        </span>
      ),
    },
    { header: "Livraison", accessorKey: "delivery" },
    {
      header: "Actions",
      id: "actions",
      cell: ({ row }) => (
        <Button variant="ghost" asChild>
          <a
            data-order={row.original.reference}
            href={"#/commandes/" + row.original.reference + "?from=accueil"}
          >
            Voir détail
          </a>
        </Button>
      ),
    },
  ];
  return (
    <>
      <Card className="overview-filters">
        <div className="order-search">
          <Search />
          <Input
            type="search"
            aria-label="Recherche dans les commandes"
            placeholder="Rechercher une référence, un nom…"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              change();
            }}
          />
        </div>
        <NativeSelect
          aria-label="Statut"
          value={state}
          onChange={(e) => {
            select(e.target.value);
            change();
          }}
        >
          <option value="">Statut</option>
          {Object.entries(states).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </NativeSelect>
        <Period
          label="Période des commandes"
          value={days}
          onChange={(n) => {
            period(n);
            change();
          }}
        />
        {(query || state || days !== 7) && (
          <Button variant="ghost" onClick={reset}>
            Réinitialiser
          </Button>
        )}
      </Card>
      <Card className="recent" ref={recent}>
        <div className="recent-title">
          <h3>Commandes récentes</h3>
          <small aria-live="polite">
            {orders.length
              ? filtered.length +
                " résultat" +
                (filtered.length === 1 ? "" : "s")
              : "Aucune donnée connectée"}
          </small>
        </div>
        <DataTable
          columns={columns}
          data={rows}
          caption="Commandes récentes"
          empty={
            <>
              <h3>
                {orders.length
                  ? "Aucune commande trouvée"
                  : "Aucune commande à afficher"}
              </h3>
              <small>
                {orders.length
                  ? "Modifiez les filtres ou la recherche."
                  : "Les données apparaîtront après connexion à l’API KITUNGA."}
              </small>
            </>
          }
        />
        <Pagination
          page={current}
          total={pages}
          onChange={(n) => {
            change(n);
            recent.current?.scrollIntoView({ block: "start" });
          }}
        />
      </Card>
    </>
  );
}
