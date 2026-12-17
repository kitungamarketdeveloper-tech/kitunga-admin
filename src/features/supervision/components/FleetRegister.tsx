import { Button } from "../../../shared/ui/button";
import { StatusBadge } from "../../../shared/ui/status-badge";
import type { FleetMission } from "../model/fleet";
import { gpsHealth, GPS_HEALTH_LABELS, needsAttention } from "../model/diagnostics";

export function FleetRegister({ items, now, onSelect }: { items: FleetMission[]; now: number; onSelect: (id: string) => void }) {
  if (!items.length) return <p role="status">Aucune course à afficher.</p>;
  return (
    <div className="overflow-x-auto" role="region" aria-label="Registre des courses" tabIndex={0}>
      <table className="w-full text-sm">
        <thead><tr className="border-b text-left">
          <th scope="col" className="p-3">Mission</th>
          <th scope="col" className="p-3">Zone</th>
          <th scope="col" className="p-3">Statut</th>
          <th scope="col" className="p-3">Signal GPS</th>
          <th scope="col" className="p-3">Carte</th>
        </tr></thead>
        <tbody>{items.map(mission => {
          const health = gpsHealth(mission, now);
          const live = health === "live";
          return <tr key={mission.id} className="border-b">
            <td className="p-3"><a className="font-medium underline" href={"#/missions/" + mission.id}>{mission.reference}</a></td>
            <td className="p-3">{mission.zoneCode}</td>
            <td className="p-3">{mission.status}</td>
            <td className="p-3"><StatusBadge label={GPS_HEALTH_LABELS[health]} tone={live ? "success" : needsAttention(health) ? "warning" : "neutral"} /></td>
          <td className="p-3"><Button size="sm" variant="outline" onClick={() => onSelect(mission.id)}>{live ? "Localiser" : "Consulter"}</Button></td>
          </tr>;
        })}</tbody>
      </table>
    </div>
  );
}
