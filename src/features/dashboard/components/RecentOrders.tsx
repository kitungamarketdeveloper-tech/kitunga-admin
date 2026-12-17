import { useState, useRef, useEffect } from "react";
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
} from "../model/orders";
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
    [page, turn] = useState(1),
    [id, show] = useState("");
  const filtered = filterRows(inRange(orders, day, days), query, state);
  const pages = Math.ceil(filtered.length / size);
  const current = Math.min(page, pages || 1);
  const rows = filtered.slice((current - 1) * size, current * size);
  const detail = rows.find((row) => row.reference === id);
  const panel = useRef<HTMLDivElement>(null);
  const recent = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (id) {
      panel.current?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({ block: "nearest" });
    }
  }, [id]);
  function close() {
    show("");
    requestAnimationFrame(() =>
      recent.current
        ?.querySelector<HTMLButtonElement>("[data-order='" + id + "']")
        ?.focus(),
    );
  }
  function change(n = 1) {
    turn(n);
    show("");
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
        <Button
          variant="ghost"
          data-order={row.original.reference}
          aria-expanded={row.original.reference === id}
          onClick={() =>
            id === row.original.reference
              ? close()
              : show(row.original.reference)
          }
        >
          {row.original.reference === id ? "Fermer" : "Voir détail"}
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
        {detail && (
          <div
            className="order-detail"
            ref={panel}
            tabIndex={-1}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
            role="region"
            aria-label="Détail de commande"
          >
            <strong>
              #{detail.reference} · {detail.buyer}
            </strong>
            <span>
              {detail.day.split("-").reverse().join("/")} à {detail.time}
            </span>
            <span>Producteur · {detail.producer}</span>
            <span>Fonds protégés · {money(detail.held)}</span>
            <Button onClick={close}>Fermer</Button>
          </div>
        )}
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
