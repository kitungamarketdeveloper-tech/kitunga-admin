import { Card } from "../../../shared/ui/card";
import { duration, type Mission } from "../model/dispatch";
export function Trip({ order }: { order: Mission }) {
  const blocked = order.mission.status === "blocked";
  return (
    <Card>
      <h3>{blocked ? "Mission et livreur" : "Livreur & trajet"}</h3>
      <dl>
        {blocked && (
          <>
            <dt>Commande</dt>
            <dd>#{order.reference}</dd>
          </>
        )}
        <dt>Livreur</dt>
        <dd>{order.mission.rider}</dd>
        <dt>Collecte</dt>
        <dd>{order.origin}</dd>
        <dt>Livraison</dt>
        <dd>{order.commune}</dd>
        <dt>Durée{!blocked && " affichée"}</dt>
        <dd>{duration(order)}</dd>
      </dl>
    </Card>
  );
}
