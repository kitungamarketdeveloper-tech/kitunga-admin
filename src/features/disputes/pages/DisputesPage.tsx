import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {disputesApi} from "../api/disputesApi";
import {OpenCaseForm} from "../components/OpenCaseForm";
import {date,states} from "../model/live";
export function DisputesPage({can,initialOrder}:{can:(p:string)=>boolean;initialOrder?:string}){
 const [page,setPage]=useState(1),[open,setOpen]=useState(!!initialOrder&&can("disputes.manage"));
 const q=disputesApi.useCasesRegisterQuery(page),d=q.currentData;
 return <><div className="ds-row"><h2>Registre des litiges</h2>{can("disputes.manage")&&<Button onClick={()=>setOpen(true)}>Ouvrir un litige</Button>}</div><div className="ds-note warning">Une décision administrative n’est pas une confirmation de remboursement.</div>
 <Card>{q.isError?<p role="alert">Registre indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<>
 <DataTable caption="Litiges" data={d.items} empty="Aucun litige." columns={[{header:"Dossier",accessorKey:"id"},{header:"Commande Farmer (UUID)",accessorKey:"orderId"},{header:"Motif",cell:({row})=>row.original.reason.slice(0,100)},{header:"État",accessorFn:c=>states[c.status]??c.status},{header:"Ouverture",accessorFn:c=>date(c.createdAt)},{header:"Actions",id:"actions",cell:({row})=><Button asChild><a href={"#/litiges/"+row.original.id}>Examiner</a></Button>}]}/>
 <div className="ds-row">{d.total} dossier(s)<Pagination page={page} total={Math.ceil(d.total/d.limit)} onChange={setPage}/></div></>}</Card>{open&&can("disputes.manage")&&<OpenCaseForm initialOrder={initialOrder} close={()=>setOpen(false)}/>}</>;
}
