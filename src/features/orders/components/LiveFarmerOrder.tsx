import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { liveOrdersApi } from "../api/liveOrdersApi";
import { formatAmount, formatDate, preparationStates, escrowStates, otpEvents, type Currency, type FarmerOrder } from "../model/live";

export function LiveFarmerOrder({ order, currency, canEscrow, canAudit, canMissions }: {
  order: FarmerOrder; currency: Currency; canEscrow: boolean; canAudit: boolean; canMissions: boolean;
}) {
  const escrow = liveOrdersApi.useOrderEscrowQuery(order.id, { skip: !canEscrow });
  const audit = liveOrdersApi.useDeliveryAuditQuery(order.mission?.id ?? "", { skip: !canAudit || !order.mission });
  const fund = escrow.currentData?.escrow;
  return <Card className="payment">
    <h2>#{order.reference} · {order.farmName ?? "Producteur"}</h2>
    <p>Préparation : {preparationStates[order.preparation.status] ?? order.preparation.status}</p>
    {order.lines.map(line => <div className="product" key={line.id}>
      <b>{line.productSnapshot.name ?? "Produit"}</b>
      <span>{line.quantity} {line.saleUnit} × {formatAmount(line.unitAmount, currency)}</span>
      <b>{formatAmount(line.totalAmount, currency)}</b>
    </div>)}
    <p><b>Sous-total : {formatAmount(order.subtotal, currency)}</b></p>
    {canEscrow && <div className="funds">
      {escrow.isError ? <span role="alert">Séquestre indisponible. <Button onClick={() => escrow.refetch()}>Réessayer</Button></span> :
        !escrow.currentData ? "Chargement du séquestre…" :
        !fund ? "Aucun séquestre alloué." : <>
          <b>{escrowStates[fund.state] ?? fund.state}</b>
          <p>Marchandises : {formatAmount(fund.gross, fund.currency)} · Livraison : {formatAmount(fund.deliveryFee, fund.currency)}</p>
          <small>Allocation : {formatDate(fund.allocatedAt)}{fund.settledAt ? " · Dernier règlement / blocage : " + formatDate(fund.settledAt) : ""}</small>
        </>}
    </div>}
    {canMissions && <p>Mission : {order.mission ? order.mission.reference + " · " + order.mission.status : "Non affectée"}</p>}
    {canMissions && order.mission && <a href={"#/missions/" + order.mission.id}>Consulter la mission</a>}
    {canAudit && order.mission && <section className="journal">
      <h3>Journal de remise OTP</h3>
      <small>30 derniers jours, 100 événements au maximum. Aucun code affiché.</small>
      {audit.isError ? <p role="alert">Journal indisponible. <Button onClick={() => audit.refetch()}>Réessayer</Button></p> :
        !audit.currentData ? <p role="status">Chargement du journal…</p> :
        audit.currentData.items.length === 0 ? <p>Aucun événement enregistré sur cette période.</p> :
        <ol className="timeline">{audit.currentData.items.filter(event => event.action in otpEvents).map(event =>
          <li key={event.id}><span>{formatDate(event.createdAt)}</span><div><b>{otpEvents[event.action]}</b><small>{event.actorRole ?? "Système"}</small></div></li>)}</ol>}
    </section>}
  </Card>;
}
