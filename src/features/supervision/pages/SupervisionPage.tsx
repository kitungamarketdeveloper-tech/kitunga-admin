import { useState } from "react";
import { fresh } from "../model/fleet";
import { useFleetSupervision } from "../model/useFleetSupervision";
import { Card, CardContent } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { FleetMetrics } from "../components/FleetMetrics";
import { FleetRegister } from "../components/FleetRegister";
import { FleetConnection } from "../components/FleetConnection";
import { FleetMapPanel } from "../components/FleetMapPanel";

export function SupervisionPage() {
  const fleet = useFleetSupervision();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zone, setZone] = useState("");
  const items = fleet.data?.items ?? [];
  const term = search.trim().toLowerCase();
  const filtered = items.filter(mission =>
    (!zone || mission.zoneCode === zone) &&
    [mission.reference, mission.riderId, mission.status].some(value => value.toLowerCase().includes(term)),
  );
  const live = items.filter(mission => fresh(mission, fleet.now)).length;
  const selected = filtered.find(mission => mission.id === selectedId && fresh(mission, fleet.now));

  function changeMode(mode: "live" | "register") {
    fleet.changeMode(mode);
    setZone("");
  }

  return (
    <section className="grid min-w-0 gap-4">
      <header className="grid gap-3">
        <h1>Supervision des livraisons</h1>
        <FleetConnection status={fleet.status} asOf={fleet.data?.asOf} />
        <div className="flex flex-wrap gap-2" aria-label="Mode de supervision">
          <Button variant={fleet.mode === "live" ? "default" : "outline"} aria-pressed={fleet.mode === "live"} onClick={() => changeMode("live")}>Supervision directe</Button>
          <Button variant={fleet.mode === "register" ? "default" : "outline"} aria-pressed={fleet.mode === "register"} onClick={() => changeMode("register")}>Registre complet (paginé)</Button>
        </div>
      </header>
      {fleet.status === "error" && <p role="alert">Supervision indisponible. Les anciennes positions sont masquées.</p>}
      {fleet.status === "fallback" && <p className="text-sm text-muted-foreground">Flux direct en reconnexion. Consultation REST toutes les 10 secondes, limitée à la première page.</p>}
      {fleet.mode === "live" && fleet.data?.nextAfter && (
        <p role="status">Couverture partielle : d'autres missions sont disponibles dans le registre paginé.</p>
      )}
      {fleet.data && <FleetMetrics total={items.length} live={live} />}
      <FleetMapPanel items={filtered} now={fleet.now} selectedId={selected?.id ?? null} onSelect={setSelectedId} />
      {selected && <Card><CardContent className="flex flex-wrap items-center gap-3">
        <strong>{selected.reference}</strong><span>{selected.zoneCode} · {selected.status}</span>
        <Button asChild size="sm"><a href={"#/missions/" + selected.id}>Détail de la mission</a></Button>
        <Button size="sm" variant="outline" onClick={() => setSelectedId(null)}>Fermer</Button>
      </CardContent></Card>}
      <Card>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid flex-1 gap-1 text-sm">Recherche dans la vue
              <input className="rounded-md border bg-background p-2" value={search} onChange={event => setSearch(event.target.value)} placeholder="Référence, Rider, statut" />
            </label>
            <label className="grid flex-1 gap-1 text-sm">Zone
              <select className="rounded-md border bg-background p-2" value={zone} onChange={event => setZone(event.target.value)}>
                <option value="">Toutes</option>
                {[...new Set(items.map(mission => mission.zoneCode))].sort().map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            {fleet.status !== "live" && <Button onClick={fleet.refresh} disabled={fleet.refreshing}>Actualiser</Button>}
          </div>
          {fleet.data ? <FleetRegister items={filtered} now={fleet.now} onSelect={setSelectedId} /> : <p role="status">Aucune donnée récente disponible.</p>}
          {fleet.mode === "register" && <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={!fleet.after} onClick={() => { fleet.setAfter(undefined); setZone(""); }}>Première page</Button>
            <Button disabled={!fleet.data?.nextAfter || fleet.refreshing} onClick={() => { fleet.setAfter(fleet.data?.nextAfter ?? undefined); setZone(""); }}>Page suivante</Button>
          </div>}
        </CardContent>
      </Card>
    </section>
  );
}
