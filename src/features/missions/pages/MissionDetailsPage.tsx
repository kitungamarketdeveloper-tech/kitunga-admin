import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { Trip } from "../components/Trip";
import { MissionHeader } from "../components/MissionHeader";
import type { Mission } from "../model/dispatch";
export function MissionDetailsPage({
  order,
  canPay,
}: {
  order: Mission;
  canPay: boolean;
}) {
  const assigned = order.mission.status === "assigned",
    done = order.mission.status === "complete";
  const handover = order.mission.handoverProof?.trim()
    ? "Remise confirmée"
    : "Livraison déclarée · preuve absente";
  const step = assigned ? 0 : done ? 4 : 2;
  const steps = [
    [
      "Affectation administrative",
      assigned
        ? "En attente d’acceptation par le livreur"
        : "Mission attribuée au livreur",
    ],
    ["Collecte chez le producteur", "Confirmation simple de récupération"],
    [
      "Transport vers le client",
      done
        ? "Transport terminé"
        : assigned
          ? "En attente de collecte"
          : "En cours de livraison",
    ],
    [
      "Remise de la commande",
      done ? handover : "Validation OTP client · 4 tentatives max.",
    ],
  ];
  return (
    <div className="missions">
      <MissionHeader order={order} />
      <div className="mission-content dispatch-grid">
        <div>
          <Card>
            <h3>Étapes de la mission</h3>
            <small>
              Progression de référence, sans coordonnées GPS en direct.
            </small>
            <ol className="mission-steps">
              {steps.map(([name, description], i) => (
                <li
                  key={name}
                  data-stage={i < step ? "past" : i === step ? "now" : "next"}
                >
                  <div>
                    <b>{name}</b>
                    <small>{description}</small>
                  </div>
                  <span>
                    {i < step ? "Terminée" : i === step ? "Active" : "À venir"}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <h3>Points de collecte & livraison</h3>
            <div className="stop">
              <b>1</b>
              <div>
                <small>COLLECTE</small>
                {order.origin}
              </div>
              <span>
                {assigned
                  ? "Collecte à confirmer"
                  : "Étape confirmée par simple récupération"}
              </span>
            </div>
            <div className="stop">
              <b>2</b>
              <div>
                <small>LIVRAISON</small>
                {order.commune}
              </div>
              <span>
                {done ? handover : "Destinataire en attente de remise"}
              </span>
            </div>
          </Card>
          <div className="route-banner">
            Trajet de la mission · {order.origin} → {order.commune}
          </div>
        </div>
        <div>
          <Trip order={order} />
          <Card>
            <h3>Validation à la remise</h3>
            <div className="mission-rule">Code client · 4 essais maximum</div>
            <p>
              Seul le Rider valide la remise avec le code fourni par le client.
            </p>
          </Card>
          <Card>
            <h3>Rémunération du Rider</h3>
            <b>Forfait fixe par livraison</b>
            <p>Règlement par l’administrateur après mission éligible.</p>
            {canPay ? (
              <Button asChild variant="outline">
                <a href={"#/remunerations/" + order.reference}>
                  Consulter la rémunération
                </a>
              </Button>
            ) : (
              <small>Paiement non renseigné.</small>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
