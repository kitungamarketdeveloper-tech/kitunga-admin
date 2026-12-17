import { StatusBadge } from "../../../shared/ui/status-badge";
import { fresh, type FleetMission } from "../model/fleet";

export function FleetRegister({ items, now }: { items: FleetMission[]; now: number }) {
  if (!items.length) return <p role="status">Aucune course à afficher.</p>;
  return (
    <div className="overflow-x-auto" role="region" aria-label="Registre des courses" tabIndex={0}>
      <table className="w-full text-sm">
        <thead><tr className="border-b text-left">
          <th scope="col" className="p-3">Mission</th>
          <th scope="col" className="p-3">Zone</th>
          <th scope="col" className="p-3">Statut</th>
          <th scope="col" className="p-3">Signal GPS</th>
        </tr></thead>
        <tbody>{items.map(mission => {
          const live = fresh(mission, now);
          return <tr key={mission.id} className="border-b">
            <td className="p-3"><a className="font-medium underline" href={"#/missions/" + mission.id}>{mission.reference}</a></td>
            <td className="p-3">{mission.zoneCode}</td>
            <td className="p-3">{mission.status}</td>
            <td className="p-3"><StatusBadge label={live ? "GPS actif" : "GPS indisponible"} tone={live ? "success" : "warning"} /></td>
          </tr>;
        })}</tbody>
      </table>
    </div>
  );
}
