import { ArrowLeft, Truck } from "lucide-react";
import { ordersApi } from "../../../shared/orders/api/ordersApi";
import { today, states } from "../../../shared/orders/orders";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { OrderStatus } from "../components/OrderStatus";
import { Payment } from "../components/Payment";
import { OtpJournal } from "../components/OtpJournal";
import { demoDetail } from "../model/demoDetail";
import { dateLabel } from "../model/register";
export function OrderDetailsPage({
  reference,
  canAudit,
  canMissions,
  backTo,
}: {
  reference: string;
  canAudit: boolean;
  canMissions: boolean;
  backTo:
    | "commandes"
    | "accueil"
    | "litiges"
    | "litiges/fonds"
    | `litiges/KT${string}`;
}) {
  const { currentData, isError, refetch } = ordersApi.useOrdersQuery(today());
  const order = currentData?.find((item) => item.reference === reference);
  const detail = order && import.meta.env.DEV ? demoDetail(order) : undefined;
  return (
    <div className="orders">
      <div className="orders-heading">
        <Button variant="ghost" asChild>
          <a
            className="order-link"
            href={"#/" + backTo}
            onClick={(event) => {
              if (
                !event.ctrlKey &&
                !event.metaKey &&
                !event.shiftKey &&
                !event.altKey &&
                history.state?.returnHash === "#/" + backTo
              ) {
                event.preventDefault();
                history.back();
              }
            }}
          >
            <ArrowLeft />
            Retour
          </a>
        </Button>
        <div>
          <h1>Détail de commande</h1>
          <small>Suivi logistique, paiement et contrôle OTP</small>
        </div>
      </div>
      <div className="orders-body">
        {isError ? (
          <div role="alert">
            Chargement impossible.{" "}
            <Button onClick={() => refetch()}>Réessayer</Button>
          </div>
        ) : !currentData ? (
          <div role="status">Chargement…</div>
        ) : !order || !detail ? (
          <h2>Commande introuvable</h2>
        ) : (
          <>
            <div className="order-reference">
              <h2>#{reference}</h2>
              <OrderStatus state={order.state} />
            </div>
            <div className="order-grid">
              <Payment order={order} detail={detail} />
              <Card>
                <h2>Historique de la commande</h2>
                <ol className="timeline">
                  {detail.timeline.map(([time, label, status]) => (
                    <li key={label}>
                      <span>{time}</span>
                      <div>
                        <b>{label}</b>
                        <small>{status}</small>
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>
              <Card>
                <h2>
                  Mission et itinéraire <Truck />
                </h2>
                <dl className="route-info">
                  <dt>Producteur</dt>
                  <dd>
                    {order.producer} · {order.origin}
                  </dd>
                  <dt>Destination</dt>
                  <dd>
                    {order.buyer} · {order.commune}
                  </dd>
                  <dt>Livreur</dt>
                  <dd>{detail.rider}</dd>
                  <dt>Progression</dt>
                  <dd>
                    {states[order.state]} · {detail.handoff}
                  </dd>
                </dl>
                {canMissions && order.mission && (
                  <Button variant="outline" asChild>
                    <a href={"#/missions/" + reference}>Consulter la mission</a>
                  </Button>
                )}
              </Card>
              <Card className="handoff">
                <h2>Sécurité de la remise</h2>
                <div>4 tentatives maximum</div>
                <b>{detail.handoff}</b>
                <p>
                  {order.state === "complete"
                    ? detail.verified
                      ? "Vérification réussie"
                      : "Vérification non documentée"
                    : detail.failures +
                      " échec" +
                      (detail.failures > 1 ? "s" : "") +
                      " · " +
                      (4 - detail.failures) +
                      " essais restants"}
                </p>
                <small>Le code de remise n’est jamais affiché ici.</small>
              </Card>
              {canAudit && (
                <OtpJournal
                  attempts={detail.attempts}
                  date={dateLabel(order.day)}
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
