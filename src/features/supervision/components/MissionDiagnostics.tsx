import type { FleetMission } from "../model/fleet";
import type { activeRoute } from "../model/route";
import type { HistoryPoint } from "../model/history";
import { gpsHealth, GPS_HEALTH_LABELS, needsAttention, routeDeviation, stationaryPattern } from "../model/diagnostics";
import { StatusBadge } from "../../../shared/ui/status-badge";

export function MissionDiagnostics({ mission, route, history, now }: {
  mission: FleetMission;
  route: ReturnType<typeof activeRoute>;
  history?: HistoryPoint[];
  now: number;
}) {
  const health = gpsHealth(mission, now);
  const deviation = routeDeviation(mission, route, now);
  const stationary = stationaryPattern(mission, history, now);
  return (
    <section className="grid gap-2 rounded-md border p-3" aria-label="Signaux opérationnels">
      <h3 className="text-sm font-medium">Signaux opérationnels</h3>
      <div><StatusBadge label={GPS_HEALTH_LABELS[health]} tone={needsAttention(health) ? "warning" : health === "live" ? "success" : "neutral"} /></div>
      {deviation?.possible && <p className="text-sm">Écart potentiel : environ {deviation.meters.toLocaleString("fr-CD")} m de l'itinéraire calculé. À vérifier sur la carte.</p>}
      {stationary && <p className="text-sm">Immobilité possible depuis au moins {Math.floor(stationary.durationSeconds / 60)} min ({stationary.samples} relevés GPS rapprochés).</p>}
      {!deviation && <p className="text-xs text-muted-foreground">Écart non évalué : un itinéraire récent et une nouvelle position précise sont nécessaires.</p>}
      {!stationary && <p className="text-xs text-muted-foreground">Immobilité non confirmée par les relevés actuellement consultés.</p>}
      <p className="text-xs text-muted-foreground">Signaux indicatifs, non enregistrés comme incidents. Aucun retard contractuel n'est déduit d'une simple estimation Google.</p>
    </section>
  );
}
