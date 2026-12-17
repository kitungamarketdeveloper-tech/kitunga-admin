import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {NativeSelect} from "../../../shared/ui/native-select";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {securityApi} from "../api/securityApi";
import {stamp} from "../model/audit";
const outcomes:Record<string,string>={SUCCESS:"Réussite",FAILED:"Échec",LOCKED:"Verrouillé",MFA_REQUIRED:"MFA requis",REPLAY:"Rejeu détecté"};
export function LoginEventsPage({canUsers}:{canUsers:boolean}){
 const [page,setPage]=useState(1),[role,setRole]=useState(""),[outcome,setOutcome]=useState("");
 const q=securityApi.useLoginEventsQuery({page,...(role?{role}:{}),...(outcome?{outcome}:{})}),d=q.currentData;
 return <Card><h3>Historique des événements d’authentification</h3><p>Événements enregistrés par le serveur. MFA_REQUIRED n’est pas une connexion réussie.</p>
 <NativeSelect aria-label="Rôle" value={role} onChange={e=>{setRole(e.target.value);setPage(1);}}><option value="">Tous rôles</option>{["ADMIN","CUSTOMER","FARMER","RIDER"].map(r=><option key={r}>{r}</option>)}</NativeSelect>
 <NativeSelect aria-label="Résultat" value={outcome} onChange={e=>{setOutcome(e.target.value);setPage(1);}}><option value="">Tous résultats</option>{Object.entries(outcomes).map(([k,v])=><option key={k} value={k}>{v}</option>)}</NativeSelect>
 {q.isError?<p role="alert">Registre indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<><DataTable caption="Événements de connexion" data={d.items} empty="Aucun événement." columns={[{header:"Date",accessorFn:e=>stamp(e.createdAt,true)},{header:"Rôle",accessorKey:"role"},{header:"Compte",cell:({row})=>row.original.userId&&canUsers?<a href={"#/utilisateurs/"+row.original.userId}>{row.original.userId}</a>:row.original.userId??"—"},{header:"Étape",accessorKey:"stage"},{header:"Résultat",accessorFn:e=>outcomes[e.outcome]??e.outcome},{header:"Origine",cell:({row})=><details><summary>{row.original.originIp??"Non renseignée"}</summary>{row.original.userAgent??"Non renseigné"}</details>}]}/><Pagination page={page} total={Math.ceil(d.total/d.limit)} onChange={setPage}/></>}</Card>;
}
