import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { fleetApi } from "../api/fleetApi";
import { useMissionHistory } from "../model/useMissionHistory";
import { useHistoryReplay } from "../model/useHistoryReplay";
import { historySegments } from "../model/history";
import type { ArchivedMission } from "../model/archive";
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { MissionHistoryControls } from "./MissionHistoryControls";
import { HistoryReplayControls } from "./HistoryReplayControls";

const MapView = lazy(() => import("./GoogleFleetMap").then(module => ({ default: module.GoogleFleetMap })));
const ignoreSelection = () => {};

export function ArchivedMissionHistory({ mission, onClose }: { mission: ArchivedMission; onClose: () => void }) {
  const query = fleetApi.useMapConfigQuery(undefined, { pollingInterval: 60_000, refetchOnMountOrArgChange: true });
  const config = query.isError ? undefined : query.currentData;
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
  }, []);
  const history = useMissionHistory(mission.id, ready && config?.enabled === true, now);
  const items = history.track?.items;
  const paths = useMemo(() => items ? historySegments(items) : [], [items]);
  const replay = useHistoryReplay(items);
  return (
    <Card>
      <CardHeader><CardTitle>Parcours archivé · {mission.reference}</CardTitle></CardHeader>
      <CardContent className="grid gap-3">
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm"><a href={"#/missions/" + mission.id}>Détail de la mission</a></Button>
          <Button variant="outline" size="sm" onClick={onClose}>Fermer</Button>
        </div>
        {config?.enabled === true ? <Suspense fallback={<p role="status">Chargement de Google Maps…</p>}>
          <MapView config={config} items={[]} now={now} selectedId={null} onSelect={ignoreSelection}
            onReady={setReady} historyPaths={paths} replayPoint={replay.sample ?? undefined} />
        </Suspense> : <p role="status">{query.isFetching ? "Vérification de Google Maps…" : "Carte indisponible ou non configurée."}</p>}
        <MissionHistoryControls state={history} />
        <HistoryReplayControls replay={replay} />
      </CardContent>
    </Card>
  );
}
