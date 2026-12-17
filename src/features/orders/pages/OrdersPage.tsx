import { useEffect, useState } from "react";
import { liveOrdersApi } from "../api/liveOrdersApi";
import { queryParams } from "../model/live";
import { LiveOrderFilters } from "../components/LiveOrderFilters";
import { LiveOrderTable } from "../components/LiveOrderTable";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Pagination } from "../../../shared/ui/pagination";
import "../orders.css";

export function OrdersPage() {
  const [reference, setReference] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(reference); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [reference]);
  const { currentData: data, isError, isFetching, refetch } =
    liveOrdersApi.useCheckoutRegisterQuery(queryParams(page, status, search), { refetchOnMountOrArgChange: true });
  const pages = data ? Math.ceil(data.total / data.limit) : 0;
  useEffect(() => {
    if (data && page > Math.max(1, pages)) setPage(Math.max(1, pages));
  }, [data, page, pages]);
  return <div className="orders">
    <div className="orders-heading"><div><h1>Commandes</h1><small>Commandes groupées et commandes par producteur</small></div></div>
    <div className="orders-body">
      <LiveOrderFilters reference={reference} status={status} onReference={setReference}
        onStatus={value => { setStatus(value); setPage(1); }} />
      <Card className="register">
        <h2>Registre des commandes</h2>
        {isError ? <div role="alert">Chargement impossible. <Button disabled={isFetching} onClick={() => refetch()}>Réessayer</Button></div> :
          !data ? <p role="status">Chargement…</p> : <>
            {isFetching && <small role="status">Actualisation…</small>}
            <LiveOrderTable rows={data.items} />
            <div className="register-footer">
              <span aria-live="polite">{data.total} résultat(s)</span>
              <Pagination alwaysVisible page={page} total={pages} onChange={setPage} />
            </div>
          </>}
      </Card>
    </div>
  </div>;
}
