import { ArrowLeft } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { labels, type Mission } from "../model/dispatch";
export function MissionHeader({ order }: { order: Mission }) {
  const blocked = order.mission.status === "blocked";
  return (
    <>
      <div className="mission-heading">
        <Button asChild variant="ghost">
          <a className="mission-link" href="#/missions">
            <ArrowLeft />
            Retour
          </a>
        </Button>
        <div>
          <h1>{blocked ? "Mission bloquée" : "Détail de mission"}</h1>
          <small>
            {blocked
              ? "Examen d’un incident et suspension de livraison"
              : "Progression, collecte et remise au client"}
          </small>
        </div>
      </div>
      <div className="mission-ref">
        <h2>#{order.reference}</h2>
        <span className={"mission-tag " + order.mission.status}>
          {labels[order.mission.status]}
        </span>
      </div>
    </>
  );
}
