import {useRef,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {Textarea} from "../../../shared/ui/textarea";
import {Pagination} from "../../../shared/ui/pagination";
import {disputesApi} from "../api/disputesApi";
import {date,type Detail} from "../model/live";
export function CaseMessages({file,canManage,onPage}:{file:Detail;canManage:boolean;onPage:(n:number)=>void}){
 const [body,setBody]=useState(""),[notice,setNotice]=useState("");
 const [send,result]=disputesApi.useCaseMessageMutation(),lock=useRef(false);
 async function submit(){if(lock.current||!canManage||file.status!=="OPEN"||!body.trim()||body.trim().length>4000)return;lock.current=true;try{await send({id:file.id,body:body.trim()}).unwrap();setBody("");setNotice("Message enregistré.");}catch{setNotice("Envoi non confirmé. Vérifiez l’historique avant de renvoyer.");}finally{lock.current=false;}}
 return <Card><h3>Échanges et instruction</h3><small>Messages textuels immuables. Les pièces jointes ne sont pas encore prises en charge.</small>
 {!file.messages.length&&<p>Aucun message sur cette page.</p>}{file.messages.map(m=><section className="ds-entry" key={m.id}><b>{m.actorId} · {date(m.createdAt)}</b><p>{m.body}</p></section>)}
 <Pagination page={file.page} total={Math.ceil(file.total/file.limit)} onChange={onPage}/>
 {canManage&&file.status==="OPEN"&&<><Textarea aria-label="Message aux parties" maxLength={4000} value={body} disabled={result.isLoading} onChange={e=>setBody(e.target.value)}/><Button disabled={result.isLoading||!body.trim()} onClick={submit}>Enregistrer le message</Button></>}{notice&&<p role="status">{notice}</p>}</Card>;
}
