import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {NativeSelect} from "../../../shared/ui/native-select";
import {Pagination} from "../../../shared/ui/pagination";
import {DataTable} from "../../../shared/ui/data-table";
import {disputesApi} from "../api/disputesApi";
import {date} from "../model/live";
export function CaseJournalPage(){
 const [page,setPage]=useState(1),[term,setTerm]=useState("DISPUTE_"),q=disputesApi.useDisputeAuditQuery({page,term}),d=q.currentData;
 return <Card><h3>Journal des opérations · 30 derniers jours</h3><NativeSelect aria-label="Type d’événement" value={term} onChange={e=>{setTerm(e.target.value);setPage(1);}}><option value="DISPUTE_">Litiges</option><option value="ESCROW_">Séquestre</option></NativeSelect>
 {q.isError?<p role="alert">Journal indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<><DataTable caption="Audit" data={d.items} empty="Aucun événement." columns={[{header:"Date",accessorFn:e=>date(e.createdAt)},{header:"Action",accessorKey:"action"},{header:"Acteur",accessorFn:e=>e.currentAdminName??e.actorRole??e.actorId},{header:"Cible",accessorKey:"targetId"},{header:"Actions",id:"actions",cell:({row})=><Button asChild><a href={"#/audit/"+row.original.id}>Détail</a></Button>}]}/><Pagination page={page} total={Math.ceil(d.summary.total/d.limit)} onChange={setPage}/></>}</Card>;
}
