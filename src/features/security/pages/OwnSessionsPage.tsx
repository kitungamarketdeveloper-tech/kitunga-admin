import {useRef,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {NativeSelect} from "../../../shared/ui/native-select";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {securityApi} from "../api/securityApi";
import {stamp} from "../model/audit";
import {states,type OwnSession} from "../model/types";
export function OwnSessionsPage({onRevoked,userId}:{onRevoked:()=>void;userId:string}){
 const [page,setPage]=useState(1),[status,setStatus]=useState(""),[selected,setSelected]=useState<OwnSession|"others"|null>(null),[notice,setNotice]=useState("");
 const q=securityApi.useOwnSessionsQuery({page,status}),d=q.currentData;
 const [one,a]=securityApi.useRevokeMutation(),[others,b]=securityApi.useRevokeOthersMutation(),lock=useRef(false);
 async function submit(){if(!selected||lock.current)return;lock.current=true;try{if(selected==="others")await others().unwrap();else{await one({userId,id:selected.id,personal:true,current:!!selected.current,reason:""}).unwrap();if(selected.current){onRevoked();return;}}setSelected(null);setPage(1);setNotice("Révocation confirmée.");}catch{setNotice("Révocation non confirmée. Actualisez les sessions.");}finally{lock.current=false;}}
 const busy=a.isLoading||b.isLoading;
 return <Card><h3>Mes sessions</h3><p>Vos propres connexions, indépendamment des permissions administratives.</p>
 <NativeSelect aria-label="État" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);setSelected(null);}}><option value="">Tous états</option>{Object.entries(states).map(([k,v])=><option key={k} value={k}>{v}</option>)}</NativeSelect>
 <Button disabled={busy||!d} onClick={()=>setSelected("others")}>Révoquer toutes mes autres sessions</Button>
 {q.isError?<p role="alert">Sessions indisponibles. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<><DataTable caption="Sessions personnelles" data={d.items} empty="Aucune session." columns={[{header:"Session",cell:({row})=>row.original.current?"Session actuelle":row.original.id},{header:"Origine",cell:({row})=><details><summary>{row.original.originIp??"—"}</summary>{row.original.userAgent??"—"}</details>},{header:"Création",accessorFn:s=>stamp(s.createdAt,true)},{header:"Activité",accessorFn:s=>stamp(s.lastSeenAt,true)},{header:"Expiration",accessorFn:s=>stamp(s.expiresAt,true)},{header:"MFA",accessorFn:s=>stamp(s.mfaVerifiedAt,true)},{header:"État",accessorFn:s=>states[s.status]},{header:"Action",id:"actions",cell:({row})=>row.original.status==="ACTIVE"?<Button disabled={busy} onClick={()=>setSelected(row.original)}>Révoquer</Button>:null}]}/><Pagination page={page} total={Math.ceil(d.total/d.limit)} onChange={n=>{setPage(n);setSelected(null);}}/></>}
 {selected&&<div role="group"><p>{selected==="others"?"Fermer toutes les autres sessions en conservant celle-ci ?":selected.current?"Fermer votre session actuelle et vous déconnecter ?":"Fermer la session sélectionnée ?"}</p><Button disabled={busy} onClick={submit}>Confirmer</Button>{" "}<Button variant="outline" disabled={busy} onClick={()=>setSelected(null)}>Annuler</Button></div>}{notice&&<p role="status">{notice}</p>}</Card>;
}
