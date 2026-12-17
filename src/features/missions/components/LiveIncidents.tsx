import { useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Pagination } from "../../../shared/ui/pagination";
import { Textarea } from "../../../shared/ui/textarea";
import { missionsApi } from "../api/missionsApi";
import { canResolve, date } from "../model/live";

export function LiveIncidents({ canManage }: { canManage: boolean }) {
 const [page, setPage] = useState(1), [status, setStatus] = useState("OPEN");
 const [selected, setSelected] = useState(""), [reason, setReason] = useState(""), [notice, setNotice] = useState("");
 const query = missionsApi.useMissionIncidentsQuery({ page, limit: 20, status });
 const [resolve, result] = missionsApi.useResolveMissionIncidentMutation();
 async function submit(id: string) {
  if (result.isLoading || !canManage || reason.trim().length < 5) return;
  try { await resolve({ id, resolution: reason.trim() }).unwrap(); setSelected(""); setReason(""); setNotice("Incident résolu."); setPage(1); }
  catch { setNotice("Résolution non confirmée. Vérifiez l’état de l’incident."); }
 }
 return <Card className="live-mission-section">
  <h3>Incidents de livraison</h3>
  <NativeSelect aria-label="Statut des incidents" value={status} onChange={e => { setStatus(e.target.value); setPage(1); setSelected(""); setReason(""); }}>
   <option value="OPEN">Ouverts</option><option value="RESOLVED">Résolus</option>
  </NativeSelect>
  {query.isError ? <p role="alert">Incidents indisponibles. <Button onClick={() => query.refetch()}>Réessayer</Button></p> :
   !query.currentData ? <p role="status">Chargement…</p> :
   <>
    {!query.currentData.items.length && <p>Aucun incident sur cette page.</p>}
    {query.currentData.items.map(item => <section className="live-incident" key={item.id}>
     <b>{item.kind} · {item.mission.reference}</b>
     <small>Incident : {item.id}</small>
     <p>{item.reason} · {date(item.createdAt)}</p>
     <a href={"#/missions/" + item.missionId}>Consulter la mission</a>
     {item.kind === "OTP_LOCKED" && !item.resolvedAt && <p>Blocage OTP : instruction du litige nécessaire.</p>}
     {item.resolvedAt && <p>Résolu le {date(item.resolvedAt)} · {item.resolution}</p>}
     {canManage && canResolve(item) && (selected === item.id ?
      <div><Textarea aria-label="Motif de résolution" maxLength={500} value={reason} onChange={e => setReason(e.target.value)} />
       <Button disabled={result.isLoading || reason.trim().length < 5} onClick={() => submit(item.id)}>Confirmer la résolution</Button>{" "}
       <Button variant="outline" disabled={result.isLoading} onClick={() => { setSelected(""); setReason(""); }}>Annuler</Button></div> :
      <Button variant="outline" disabled={result.isLoading} onClick={() => { setSelected(item.id); setReason(""); setNotice(""); }}>Résoudre</Button>)}
    </section>)}
    <Pagination page={page} total={Math.ceil(query.currentData.total / query.currentData.limit)} onChange={n => { setPage(n); setSelected(""); setReason(""); }} />
   </>}
  {notice && <p role="status">{notice}</p>}
 </Card>;
}
