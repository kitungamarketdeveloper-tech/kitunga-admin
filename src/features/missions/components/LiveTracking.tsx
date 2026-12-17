import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { missionsApi } from "../api/missionsApi";
import { date } from "../model/live";

export function LiveTracking({ id }: { id: string }) {
 const query = missionsApi.useMissionTrackingQuery(id, { pollingInterval: 15000, refetchOnMountOrArgChange: true });
 const data = query.currentData;
 return <Card className="live-mission-section">
  <h3>Suivi GPS · actualisation toutes les 15 secondes</h3>
  {query.isError ? <p role="alert">Suivi indisponible. <Button onClick={() => query.refetch()}>Réessayer</Button></p> :
   !data ? <p role="status">Chargement de la position…</p> :
   <>
    <p>{data.locationStatus === "LIVE" && data.location ? "Position récente" : data.locationStatus === "STALE" ? "Position obsolète" : "Position indisponible"}</p>
    <p>Dernière observation : {date(data.lastObservedAt)}</p>
    {data.locationStatus === "LIVE" && data.location && <>
     <p>Latitude : {data.location.latitude.toFixed(5)} · Longitude : {data.location.longitude.toFixed(5)}</p>
     {data.location.accuracy != null && <p>Précision : {data.location.accuracy} m</p>}
    </>}
    {data.locationStatus === "LIVE" && data.routing ? <p>Distance routière : {(data.routing.distanceMeters / 1000).toFixed(2)} km · Durée estimée : {Math.ceil(data.routing.durationSeconds / 60)} min · Arrivée estimée : {date(data.routing.estimatedArrivalAt)}</p> :
     <p>Estimation routière indisponible.</p>}
   </>}
 </Card>;
}
