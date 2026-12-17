import { useEffect, useRef, useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { missionsApi } from "../api/missionsApi";
import { date } from "../model/live";
import { currentEstimate } from "../model/route-estimate";

export function LiveTracking({ id }: { id: string }) {
 const query = missionsApi.useMissionTrackingQuery(id, { pollingInterval: 15000, refetchOnMountOrArgChange: true });
 const [calculate, result] = missionsApi.useEstimateMissionRouteMutation();
 const pending = useRef<ReturnType<typeof calculate> | null>(null);
 const [now,setNow] = useState(Date.now);
 const data = query.isError ? undefined : query.currentData;
 const route = currentEstimate(data, result.originalArgs === id ? result.data : undefined, now);
 const reset = result.reset;
 useEffect(() => {
  const tick = () => setNow(Date.now());
  const timer = setInterval(tick,1000);
  document.addEventListener("visibilitychange",tick);
  return () => { clearInterval(timer); document.removeEventListener("visibilitychange",tick); };
 }, []);
 useEffect(() => () => { pending.current?.abort(); pending.current = null; reset(); }, [id, reset]);
 const eligible = data?.locationStatus === "LIVE" && !!data.location && !!data.mission &&
   ["EN_ROUTE_PICKUP","AT_PICKUP","PICKUP_ACKNOWLEDGED","IN_TRANSIT"].includes(data.mission.status);
 function request() {
  if (!eligible || pending.current) return;
  const action = calculate(id);
  pending.current = action;
  void action.then(() => { if (pending.current === action) pending.current = null; });
 }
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
    <Button size="sm" variant="outline" disabled={!eligible || result.isLoading} onClick={request}>{result.isLoading ? "Calcul…" : "Calculer la distance et la durée"}</Button>
    {route ? <p>Distance routière : {(route.roadDistanceMeters / 1000).toFixed(2)} km · Durée estimée : {Math.ceil(route.durationSeconds / 60)} min · Arrivée estimée : {date(route.estimatedArrivalAt)}</p> :
     <p>Estimation routière non disponible ou expirée. Calcul à la demande uniquement.</p>}
    {result.isError && <p role="alert">Calcul indisponible.</p>}
   </>}
 </Card>;
}
