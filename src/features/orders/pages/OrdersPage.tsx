import { useState, useRef } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Pagination } from "../../../shared/ui/pagination";
import { ordersApi } from "../../../shared/orders/api/ordersApi";
import { today, states } from "../../../shared/orders/orders";
import { OrderTable } from "../components/OrderTable";
import { OrderFilters } from "../components/OrderFilters";
import { register, initial } from "../model/register";
export function OrdersPage() {
  const [filters, update] = useState(initial);
  const panel = useRef<HTMLDivElement>(null);
  const day = today();
  const {
    currentData: orders,
    isError,
    refetch,
  } = ordersApi.useOrdersQuery(day);
  if (isError)
    return (
      <article>
        <p role="alert">Impossible de charger les commandes.</p>
        <Button onClick={() => refetch()}>Réessayer</Button>
      </article>
    );
  if (!orders)
    return <article role="status">Chargement des commandes…</article>;
  const communes = [...new Set(orders.map((row) => row.commune))].sort();
  const { current, total, count, rows } = register(orders, day, filters);
  return (
    <div className="orders">
      <div className="orders-heading">
        <div>
          <h1>Commandes</h1>
          <small>Suivi des commandes, paiements et livraisons</small>
        </div>
      </div>
      <div className="orders-body">
        <OrderFilters filters={filters} communes={communes} onChange={update} />
        <Card className="register" ref={panel}>
          <h2>
            Commandes
            {filters.state &&
              " · " + states[filters.state as keyof typeof states]}
          </h2>
          <OrderTable rows={rows} />
          <div className="register-footer">
            <span aria-live="polite">
              {count
                ? count +
                  " résultat" +
                  (count === 1 ? "" : "s") +
                  " · Page " +
                  current +
                  " / " +
                  total
                : "Aucun résultat"}
            </span>
            <Pagination
              alwaysVisible
              page={current}
              total={total}
              onChange={(page) => {
                update({ ...filters, page });
                panel.current?.scrollIntoView({ block: "start" });
              }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
