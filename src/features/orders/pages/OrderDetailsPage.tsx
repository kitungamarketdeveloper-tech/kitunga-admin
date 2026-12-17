import { ArrowLeft } from "lucide-react";
import { liveOrdersApi } from "../api/liveOrdersApi";
import { checkoutStates, findCheckout, formatAmount, formatDate, queryParams } from "../model/live";
import { LiveFarmerOrder } from "../components/LiveFarmerOrder";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import "../orders.css";

export function OrderDetailsPage({ reference, canAudit, canMissions, canEscrow = false, backTo }: {
  reference: string; canAudit: boolean; canMissions: boolean; canEscrow?: boolean;
  backTo: string;
}) {
  const lookup = liveOrdersApi.useCheckoutRegisterQuery(queryParams(1, "", reference));
  const matched = lookup.currentData && findCheckout(lookup.currentData.items, reference);
  const detail = liveOrdersApi.useCheckoutDetailsQuery(matched?.id ?? "", { skip: !matched, refetchOnMountOrArgChange: true });
  const data = detail.currentData;
  const selected = data?.orders.filter(order => order.reference === reference);
  return <div className="orders">
    <div className="orders-heading">
      <Button variant="ghost" asChild><a className="order-link" href={"#/" + backTo}><ArrowLeft />Retour</a></Button>
      <div><h1>Détail de commande</h1><small>Produits, paiement et remise</small></div>
    </div>
    <div className="orders-body">
      {lookup.isError || detail.isError ? <p role="alert">Chargement impossible. <Button onClick={() => lookup.isError ? lookup.refetch() : detail.refetch()}>Réessayer</Button></p> :
        !lookup.currentData || (matched && !data) ? <p role="status">Chargement…</p> :
        !matched || !data ? <h2>Commande introuvable</h2> : <>
          <div className="order-reference"><h2>#{reference}</h2><span>{checkoutStates[data.status] ?? data.status}</span></div>
          <Card>
            <h2>Commande groupée #{data.reference}</h2>
            <p>Créée le {formatDate(data.createdAt)} · {data.orders.length} producteur(s)</p>
            <dl className="amounts">
              <dt>Marchandises</dt><dd>{formatAmount(data.subtotal, data.currency)}</dd>
              <dt>Livraison</dt><dd>{formatAmount(data.deliveryFee, data.currency)}</dd>
              <dt>Total groupé</dt><dd>{formatAmount(data.totalAmount, data.currency)}</dd>
            </dl>
            <small>État du checkout : {checkoutStates[data.status] ?? data.status}</small>
          </Card>
          <div className="order-grid">
            {(selected?.length ? selected : data.orders).map(order => <LiveFarmerOrder key={order.id}
              order={order} currency={data.currency} canAudit={canAudit} canMissions={canMissions} canEscrow={canEscrow} />)}
          </div>
        </>}
    </div>
  </div>;
}
