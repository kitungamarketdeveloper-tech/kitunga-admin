import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/ui/card";
import type { fleetDiagnostics } from "../model/diagnostics";

export function FleetDiagnostics({ data, global, asOf }: { data: ReturnType<typeof fleetDiagnostics>; global: boolean; asOf?: string }) {
  const metrics = [
    { label: global ? "Toutes les courses actives" : "Courses dans la vue", value: data.total },
    { label: "GPS actifs", value: data.live },
    { label: "Signaux périmés", value: data.stale },
    { label: "Signaux indisponibles", value: data.missing },
    { label: "GPS non attendu", value: data.notExpected },
  ];
  return (
    <section className="grid gap-3" aria-label="Indicateurs de supervision">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <strong>{global ? "Synthèse globale de la flotte" : "Synthèse locale — couverture limitée"}</strong>
        {asOf && <span className="text-muted-foreground">Au {new Date(asOf).toLocaleTimeString("fr-CD", { timeZone: "Africa/Kinshasa" })}</span>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map(metric => <Card key={metric.label} className="gap-2">
          <CardHeader><CardTitle>{metric.label}</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold tabular-nums">{metric.value}</CardContent>
        </Card>)}
      </div>
      <Card>
        <CardHeader><CardTitle>Situation par zone</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Indicateurs par zone">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left"><th scope="col" className="p-2">Zone</th><th scope="col" className="p-2">Courses</th><th scope="col" className="p-2">GPS actifs</th><th scope="col" className="p-2">À vérifier</th><th scope="col" className="p-2">Non attendus</th></tr></thead>
              <tbody>{data.zones.map(zone => <tr key={zone.zone} className="border-b">
                <td className="p-2">{zone.zone}</td><td className="p-2 tabular-nums">{zone.total}</td>
                <td className="p-2 tabular-nums">{zone.live}</td><td className="p-2 tabular-nums">{zone.attention}</td>
                <td className="p-2 tabular-nums">{zone.notExpected}</td>
              </tr>)}</tbody>
            </table>
            {!data.zones.length && <p className="p-2 text-sm">Aucune course dans la vue.</p>}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{global ? "Toutes les missions non clôturées. La carte et le registre peuvent ne montrer qu’une partie des courses." : "Indicateurs de la vue chargée, non des totaux de toute la flotte."} Un signal indisponible ne prouve pas un incident.</p>
        </CardContent>
      </Card>
    </section>
  );
}
