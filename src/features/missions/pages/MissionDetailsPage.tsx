import { useRef, useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Textarea } from "../../../shared/ui/textarea";
import { missionsApi } from "../api/missionsApi";
import { states, date, revocable, isMissionId, findMissionId } from "../model/live";
import { LiveTracking } from "../components/LiveTracking";

export function MissionDetailsPage({ reference, canAssign, canPay, canLocate, canReadOrders }: { reference: string; canAssign: boolean; canPay: boolean; canLocate: boolean; canReadOrders: boolean }) {
 const direct = isMissionId(reference);
 const lookup = missionsApi.useMissionLookupQuery(reference, { skip: direct || !canReadOrders });
 const id = direct ? reference : findMissionId(lookup.currentData?.items ?? [], reference);
 const query = missionsApi.useMissionDetailQuery(id ?? "", { skip: !id });
 const [revoke, result] = missionsApi.useRevokeMissionMutation();
 const [reason, setReason] = useState(""), [notice, setNotice] = useState("");
 const pending = useRef<{ key: string; requestId: string } | null>(null);
 const data = query.currentData;
 async function submit() {
  if (!data || !canAssign || !revocable(data.status) || result.isLoading || reason.trim().length < 5) return;
  const key = data.id + ":" + data.revision + ":" + reason.trim();
  if (pending.current?.key !== key) pending.current = { key, requestId: crypto.randomUUID() };
  try {
   await revoke({ id: data.id, requestId: pending.current.requestId, expectedRevision: data.revision, reason: reason.trim() }).unwrap();
   pending.current = null; setReason(""); setNotice("Mission révoquée.");
  } catch { setNotice("Révocation non confirmée. Vérifiez le registre avant toute nouvelle décision."); }
 }
 return <div className="missions">
  <div className="mission-heading"><Button variant="ghost" asChild><a href="#/missions">Retour</a></Button><h1>Détail de mission</h1></div>
  <div className="mission-content">
   {lookup.isError || query.isError ? <p role="alert">Chargement impossible. <Button onClick={() => lookup.isError ? lookup.refetch() : query.refetch()}>Réessayer</Button></p> :
    !direct && !canReadOrders ? <p>Ouvrez la mission par son identifiant depuis le registre.</p> :
    !direct && !lookup.currentData || id && !data ? <p role="status">Chargement…</p> :
    !data ? <p>Mission introuvable.</p> :
    <>
     <Card className="live-mission-section"><h2>{data.reference}</h2><p>Commande {data.orderReference} · {states[data.status] ?? data.status}</p>
      <p>Affectation : {date(data.assignedAt)} · Clôture : {date(data.closedAt)}</p>
      <p>État financier : {data.paymentStatus} · Préparation : {data.preparationStatus ?? "—"}</p>
      {canReadOrders && <a href={"#/commandes/" + data.orderReference}>Consulter la commande</a>}
      {canPay && data.status==="DELIVERED" && <p><a href={"#/remunerations?mission="+data.id}>Examiner la rémunération de la mission</a></p>}
     </Card>
     <Card className="live-mission-section"><h3>Historique de la mission</h3>
      <ol className="mission-steps">{data.events.map(event => <li key={event.revision}><div><b>{event.action}</b><small>{date(event.createdAt)} {event.reason ?? ""}</small></div></li>)}</ol>
      {!data.events.length && <p>Aucun événement.</p>}
      <small>La remise exige un OTP client ; blocage après cinq échecs. Aucun code affiché.</small>
     </Card>
     {canLocate && <LiveTracking id={data.id} />}
     {canAssign && revocable(data.status) && <Card className="live-mission-section"><h3>Révoquer l’affectation</h3>
      <p>Possible uniquement avant l’accusé de collecte et en l’absence d’incident bloquant.</p>
      <Textarea aria-label="Motif de révocation" value={reason} maxLength={500} onChange={e => setReason(e.target.value)} />
      <Button disabled={result.isLoading || reason.trim().length < 5} onClick={submit}>Confirmer la révocation</Button></Card>}
     {notice && <p role="status">{notice}</p>}
    </>}
  </div>
 </div>;
}
