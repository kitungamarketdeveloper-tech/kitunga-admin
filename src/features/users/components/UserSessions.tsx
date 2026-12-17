import {useRef,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {NativeSelect} from "../../../shared/ui/native-select";
import {Textarea} from "../../../shared/ui/textarea";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {usersApi} from "../api/usersApi";
import {date,mayManage,validReason,type DirectoryUser} from "../model/directory";
export function UserSessions({user,actorId,superAdmin,can}:{user:DirectoryUser;actorId:string;superAdmin:boolean;can:(p:string)=>boolean}){
 const [page,setPage]=useState(1),[status,setStatus]=useState(""),[selected,setSelected]=useState(""),[reason,setReason]=useState(""),[notice,setNotice]=useState("");
 const allowed=mayManage(user,actorId,superAdmin,can("sessions.revoke"));
 const q=usersApi.useUserSessionsQuery({id:user.id,page,status}),d=q.currentData;
 const [revoke,result]=usersApi.useRevokeUserSessionsMutation(),lock=useRef(false);
 async function submit(){if(!allowed||!selected||!validReason(reason)||lock.current)return;lock.current=true;try{await revoke({id:user.id,...(selected==="all"?{}:{sessionId:selected}),reason:reason.trim()}).unwrap();setNotice("Révocation enregistrée.");setSelected("");setReason("");setPage(1);}catch{setNotice("Révocation non confirmée. Vérifiez le registre.");}finally{lock.current=false;}}
 return <Card><h3>Sessions du compte</h3><p>La révocation invalide l’accès et les autorisations financières associées. Les comptes protégés ne peuvent pas être révoqués par cette procédure.</p>
 <NativeSelect aria-label="État des sessions" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);setSelected("");}}><option value="">Tous états</option><option value="ACTIVE">Actives</option><option value="REVOKED">Révoquées</option><option value="EXPIRED">Expirées</option></NativeSelect>
 {allowed&&<Button disabled={result.isLoading||!d} onClick={()=>{setSelected("all");setReason("");}}>Révoquer toutes les sessions</Button>}
 {q.isError?<p role="alert">Sessions indisponibles. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<><DataTable caption="Sessions du compte" data={d.items} empty="Aucune session." columns={[{header:"Session",accessorKey:"id"},{header:"Origine",cell:({row})=><details><summary>{row.original.originIp??"—"}</summary>{row.original.userAgent??"—"}</details>},{header:"Création",accessorFn:s=>date(s.createdAt)},{header:"Activité",accessorFn:s=>date(s.lastSeenAt)},{header:"Expiration",accessorFn:s=>date(s.expiresAt)},{header:"État",accessorKey:"status"},{header:"Action",id:"actions",cell:({row})=>allowed&&row.original.status==="ACTIVE"?<Button disabled={result.isLoading} onClick={()=>{setSelected(row.original.id);setReason("");}}>Révoquer</Button>:null}]}/><Pagination page={page} total={Math.ceil(d.total/d.limit)} onChange={n=>{setPage(n);setSelected("");}}/></>}
 {selected&&allowed&&<><p>{selected==="all"?"Confirmer la révocation de toutes les sessions de ce compte.":"Confirmer la révocation de la session "+selected+"."}</p><Textarea aria-label="Motif de révocation" maxLength={500} value={reason} disabled={result.isLoading} onChange={e=>setReason(e.target.value)}/><Button disabled={result.isLoading||!validReason(reason)} onClick={submit}>Confirmer</Button>{" "}<Button variant="outline" disabled={result.isLoading} onClick={()=>setSelected("")}>Annuler</Button></>}{notice&&<p role="status">{notice}</p>}</Card>;
}
