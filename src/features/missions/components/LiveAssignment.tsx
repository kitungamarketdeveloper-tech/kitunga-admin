import { useRef, useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Pagination } from "../../../shared/ui/pagination";
import { missionsApi } from "../api/missionsApi";
import { date } from "../model/live";

export function LiveAssignment({ canAssign }: { canAssign: boolean }) {
 const [page, setPage] = useState(1), [orderId, setOrder] = useState(""), [riderId, setRider] = useState("");
 const [radius, setRadius] = useState(10000), [confirm, setConfirm] = useState(false), [notice, setNotice] = useState("");
 const request = useRef<{ key: string; id: string } | null>(null);
 const locked = useRef(false);
 const ready = missionsApi.useReadyMissionOrdersQuery({ page, limit: 20 });
 const candidates = missionsApi.useMissionCandidatesQuery({ orderId, radiusMeters: radius }, { skip: !canAssign || !orderId });
 const [assign, result] = missionsApi.useAssignMissionMutation();
 const selected = ready.currentData?.items.find(x => x.id === orderId);
 const rider = candidates.currentData?.items.find(x => x.riderId === riderId);
 function reset() { setRider(""); setConfirm(false); }
 async function submit() {
  if (locked.current || !canAssign || !selected || !rider || !confirm) return;
  locked.current = true;
  const key = orderId + ":" + riderId;
  if (request.current?.key !== key) request.current = { key, id: crypto.randomUUID() };
  setNotice("");
  try {
   const mission = await assign({ orderId, riderId, requestId: request.current.id }).unwrap();
   setNotice("Mission " + mission.reference + " affectée. En attente de décision du Rider.");
   request.current = null; setOrder(""); reset(); setPage(1);
  } catch {
   setNotice("Affectation non confirmée. Vérifiez le registre ou réessayez la même demande.");
  } finally { locked.current = false; }
 }
 return <Card className="live-mission-section">
  <h3>Commandes prêtes à affecter</h3>
  <p>{ready.currentData ? ready.currentData.total + " commande(s) prête(s)" : "Vérification de la file…"}</p>
  {ready.isError ? <p role="alert">File indisponible. <Button onClick={() => ready.refetch()}>Réessayer</Button></p> :
   ready.currentData && <>
    {ready.currentData.items.length === 0 ? <p>Aucune commande prête sur cette page.</p> :
     <NativeSelect aria-label="Commande prête" value={orderId} disabled={result.isLoading || !canAssign}
      onChange={e => { setOrder(e.target.value); reset(); }}>
      <option value="">Sélectionner une commande</option>
      {ready.currentData.items.map(order => <option key={order.id} value={order.id}>{order.reference} · {date(order.preparation.readyAt)}</option>)}
     </NativeSelect>}
    <Pagination page={page} total={Math.ceil(ready.currentData.total / ready.currentData.limit)} onChange={n => { setPage(n); setOrder(""); reset(); }} />
   </>}
  {!canAssign && <p>Affectation réservée aux administrateurs autorisés.</p>}
  {canAssign && selected && <>
   <label>Rayon de recherche <NativeSelect value={radius} disabled={result.isLoading} onChange={e => { setRadius(Number(e.target.value)); reset(); }}>
    {[1000, 5000, 10000, 20000, 50000].map(n => <option key={n} value={n}>{n / 1000} km</option>)}
   </NativeSelect></label>
   {candidates.isError ? <p role="alert">Éligibilité non confirmée. <Button onClick={() => candidates.refetch()}>Actualiser</Button></p> :
    !candidates.currentData ? <p role="status">Recherche des Riders…</p> :
    <>
     <p>Zone {candidates.currentData.zone} · {candidates.currentData.items.length} candidat(s) éligible(s)</p>
     <NativeSelect aria-label="Rider éligible" value={riderId} disabled={result.isLoading}
       onChange={e => { setRider(e.target.value); setConfirm(false); }}>
      <option value="">Sélectionner un Rider</option>
      {candidates.currentData.items.map(x => <option key={x.riderId} value={x.riderId}>{x.firstName} {x.lastName} · {x.employeeCode} · {(x.distanceMeters / 1000).toFixed(2)} km</option>)}
     </NativeSelect>
     <small>Distance à vol d’oiseau, pas une estimation routière.</small>
     {rider && !confirm && <Button disabled={result.isLoading} onClick={() => setConfirm(true)}>Préparer l’affectation</Button>}
     {rider && confirm && <div role="group" aria-label="Confirmer l’affectation">
      <p>Confirmer {selected.reference} pour {rider.firstName} {rider.lastName} ?</p>
      <Button disabled={result.isLoading || candidates.isFetching} onClick={submit}>Confirmer l’affectation</Button>{" "}
      <Button variant="outline" disabled={result.isLoading} onClick={() => setConfirm(false)}>Annuler</Button>
     </div>}
    </>}
  </>}
  {notice && <p role="status">{notice}</p>}
 </Card>;
}
