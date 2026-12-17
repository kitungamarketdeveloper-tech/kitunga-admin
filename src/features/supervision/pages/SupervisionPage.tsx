import { useEffect, useState } from "react";
import { fleetApi } from "../api/fleetApi";
import { fresh } from "../model/fleet";
import { Card, CardContent } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { FleetMetrics } from "../components/FleetMetrics";
import { FleetRegister } from "../components/FleetRegister";

export function SupervisionPage() {
  const [after, setAfter] = useState<string>();
  const [search, setSearch] = useState("");
  const [zone, setZone] = useState("");
  const [now, setNow] = useState(Date.now);
  const query = fleetApi.useFleetQuery(after, {
    pollingInterval: 10_000,
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const data = query.isError ? undefined : query.currentData;
  const items = data?.items ?? [];
  const term = search.trim().toLowerCase();
  const filtered = items.filter(mission =>
    (!zone || mission.zoneCode === zone) &&
    [mission.reference, mission.riderId, mission.status].some(value => value.toLowerCase().includes(term)),
  );
  const live = items.filter(mission => fresh(mission, now)).length;

  return (
    <section className="grid min-w-0 gap-4">
      <header>
        <h1>Supervision des livraisons</h1>
        <p className="text-muted-foreground">Actualisation toutes les 10 secondes.</p>
      </header>
      {query.isError && <p role="alert">Supervision indisponible. Les anciennes positions sont masquées.</p>}
      <FleetMetrics total={items.length} live={live} />
      <Card>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid flex-1 gap-1 text-sm">Recherche
              <input className="rounded-md border bg-background p-2" value={search} onChange={event => setSearch(event.target.value)} placeholder="Référence, Rider, statut" />
            </label>
            <label className="grid flex-1 gap-1 text-sm">Zone
              <select className="rounded-md border bg-background p-2" value={zone} onChange={event => setZone(event.target.value)}>
                <option value="">Toutes</option>
                {[...new Set(items.map(mission => mission.zoneCode))].sort().map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            <Button onClick={() => void query.refetch()} disabled={query.isFetching}>Actualiser</Button>
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {query.isFetching ? "Actualisation…" : data ? "Dernière réponse : " + new Date(data.asOf).toLocaleTimeString("fr-CD", { timeZone: "Africa/Kinshasa" }) : "En attente de données"}
          </p>
          <FleetRegister items={filtered} now={now} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={!after} onClick={() => { setAfter(undefined); setZone(""); }}>Première page</Button>
            <Button disabled={!data?.nextAfter || query.isFetching} onClick={() => { setAfter(data?.nextAfter ?? undefined); setZone(""); }}>Page suivante</Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
