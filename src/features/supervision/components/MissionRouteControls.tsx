import { Button } from "../../../shared/ui/button";
import type { FleetMission } from "../model/fleet";
import type { useMissionRoute } from "../model/useMissionRoute";

const unavailable = {
  NO_FRESH_ROUTE_TARGET: "Aucune position récente ou destination de trajet disponible.",
  PROVIDER_DISABLED: "Google Routes n'est pas configuré.",
  PROVIDER_UNAVAILABLE: "Google Routes ne peut pas calculer cet itinéraire.",
  MISSION_CHANGED: "La mission a changé pendant le calcul. Relancez si nécessaire.",
};

export function MissionRouteControls({ mission, state, onClose }: {
  mission: FleetMission;
  state: ReturnType<typeof useMissionRoute>;
  onClose: () => void;
}) {
  return (
    <div className="grid gap-3 rounded-md border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <strong>{mission.reference}</strong>
        <span className="text-sm text-muted-foreground">{mission.zoneCode}</span>
        <Button asChild size="sm" variant="outline"><a href={"#/missions/" + mission.id}>Détail de la mission</a></Button>
        <Button size="sm" variant="outline" onClick={onClose}>Fermer</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={!state.eligible || state.loading} onClick={state.request}>
          {state.loading ? "Calcul en cours…" : state.route ? "Recalculer l'itinéraire" : "Tracer l'itinéraire prévu"}
        </Button>
        <span className="text-xs text-muted-foreground">Calcul automobile à la demande, sans trafic temps réel.</span>
      </div>
      {state.error && <p role="alert">Calcul impossible. Vérifiez les droits ou réessayez plus tard (quota possible).</p>}
      {state.unavailable && <p role="status">{unavailable[state.unavailable]}</p>}
      {state.route && <div className="grid gap-1 text-sm">
        <p className="font-medium">Itinéraire prévu · {state.route.targetType === "PICKUP" ? "vers la collecte" : "vers la livraison"}</p>
        <p>{(state.route.route.roadDistanceMeters / 1000).toLocaleString("fr-CD", { maximumFractionDigits: 2 })} km · {Math.ceil(state.route.route.durationSeconds / 60)} min estimées</p>
        <p className="text-muted-foreground">Arrivée estimée : {new Date(state.route.route.estimatedArrivalAt).toLocaleTimeString("fr-CD", {timeZone:"Africa/Kinshasa", hour:"2-digit", minute:"2-digit"})} · calcul Google à {new Date(state.route.route.calculatedAt).toLocaleTimeString("fr-CD", {timeZone:"Africa/Kinshasa"})}.</p>
      </div>}
    </div>
  );
}
