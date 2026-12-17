import {useState} from "react";
import {Button} from "../../../shared/ui/button";
import {Card} from "../../../shared/ui/card";
import {disputesApi} from "../api/disputesApi";
import {CaseDecision} from "../components/CaseDecision";
import {CaseMessages} from "../components/CaseMessages";
import {EscrowFacts} from "../components/EscrowFacts";
import {date,states} from "../model/live";
export function CasePage({id,can,actorId}:{id:string;can:(p:string)=>boolean;actorId:string}){
 const [page,setPage]=useState(1),q=disputesApi.useCaseDetailQuery({id,page},{refetchOnMountOrArgChange:true}),d=q.currentData;
 if(q.isError)return <p role="alert">Dossier indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>;
 if(!d)return <p role="status">Chargement…</p>;
 return <div className="live-dispute-stack"><Card><h3>Signalement · {states[d.status]??d.status}</h3><dl><dt>Dossier</dt><dd>{d.id}</dd><dt>Commande Farmer</dt><dd>{d.orderId}</dd><dt>Ouvert par</dt><dd>{d.openedBy}</dd><dt>Ouverture</dt><dd>{date(d.createdAt)}</dd><dt>Clôture</dt><dd>{date(d.closedAt)}</dd></dl><p>{d.reason}</p></Card>
 {can("escrow.read")&&<EscrowFacts orderId={d.orderId} can={can}/>}
 <CaseMessages file={d} canManage={can("disputes.manage")} onPage={setPage}/><CaseDecision file={d} actorId={actorId} can={can}/></div>;
}
