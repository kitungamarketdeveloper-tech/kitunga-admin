import { lazy, Suspense, useMemo, useState } from "react";
import { fleetApi } from "../api/fleetApi";
import type { FleetMission } from "../model/fleet";
import { useMissionRoute } from "../model/useMissionRoute";
import { useHistoryReplay } from "../model/useHistoryReplay";
import { HistoryReplayControls } from "./HistoryReplayControls";
import { useMissionHistory } from "../model/useMissionHistory";
import { historySegments } from "../model/history";
import { MissionHistoryControls } from "./MissionHistoryControls";
import { decodePolyline } from "../model/route";
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/ui/card";
import { MissionDiagnostics } from "./MissionDiagnostics";
import { MissionRouteControls } from "./MissionRouteControls";

const MapView = lazy(() => import("./GoogleFleetMap").then(module => ({ default: module.GoogleFleetMap })));

type Props = { items: FleetMission[]; now: number; selectedId: string | null; onSelect: (id: string | null) => void };

export function FleetMapPanel({ items, now, selectedId, onSelect }: Props) {
  const query = fleetApi.useMapConfigQuery(undefined, { pollingInterval: 60_000, refetchOnMountOrArgChange: true });
  const config = query.isError ? undefined : query.currentData;
  const [ready, setReady] = useState(false);
  const selected = items.find(mission => mission.id === selectedId);
  const route = useMissionRoute(selected, now, ready && config?.enabled === true);
  const history = useMissionHistory(selected?.id, ready && config?.enabled === true, now);
  const historyItems = history.track?.items;
  const replay = useHistoryReplay(historyItems);
  const segments = useMemo(() => historyItems ? historySegments(historyItems) : [], [historyItems]);
  const encoded = route.route?.route.encodedPolyline;
  const path = useMemo(() => encoded ? decodePolyline(encoded) ?? undefined : undefined, [encoded]);

  return (
    <Card>
      <CardHeader><CardTitle>Carte des livraisons</CardTitle></CardHeader>
      <CardContent className="grid gap-4">
        {query.isError ? <p role="status">Configuration cartographique indisponible.</p> :
          config?.enabled === true ? (
            <Suspense fallback={<p role="status">Chargement de la carte…</p>}>
              <MapView config={config} items={items} now={now} selectedId={selected?.id ?? null}
                onSelect={onSelect} onReady={setReady} routePath={path} historyPaths={segments} replayPoint={replay.sample ?? undefined} />
            </Suspense>
          ) : <p role="status">{query.isFetching ? "Vérification de la configuration…" :
            "Google Maps non configuré. Le registre reste disponible."}</p>}
        {selected && <>
          <MissionRouteControls mission={selected} state={route} onClose={() => onSelect(null)} />
          <MissionDiagnostics mission={selected} route={route.route} history={historyItems} now={now} />
          <MissionHistoryControls state={history} />
          <HistoryReplayControls replay={replay} />
        </>}
      </CardContent>
    </Card>
  );
}
