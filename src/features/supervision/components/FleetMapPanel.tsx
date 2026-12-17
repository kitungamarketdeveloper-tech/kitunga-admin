import { lazy, Suspense } from "react";
import { fleetApi } from "../api/fleetApi";
import type { FleetMission } from "../model/fleet";
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/ui/card";

const MapView = lazy(() => import("./FleetMap").then(module => ({ default: module.FleetMap })));

type Props = { items: FleetMission[]; now: number; selectedId: string | null; onSelect: (id: string) => void };

export function FleetMapPanel(props: Props) {
  const config = fleetApi.useMapConfigQuery(undefined, { pollingInterval: 60_000, refetchOnMountOrArgChange: true });
  return (
    <Card>
      <CardHeader><CardTitle>Carte des livraisons</CardTitle></CardHeader>
      <CardContent>
        {config.isError ? <p role="status">Configuration cartographique indisponible.</p> :
          config.currentData?.enabled === true ? (
            <Suspense fallback={<p role="status">Chargement de la carte…</p>}>
              <MapView {...props} maxZoom={config.currentData.maxZoom} />
            </Suspense>
          ) : <p role="status">{config.isFetching ? "Vérification du fournisseur de tuiles…" :
            "Fond cartographique non configuré. Le registre des courses reste disponible."}</p>}
      </CardContent>
    </Card>
  );
}
