import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {alertsApi} from "../api/alertsApi";
import {date} from "../model/live";
export function AlertLogPage(){
 const [page,setPage]=useState(1),q=alertsApi.useAlertAuditQuery(page,{pollingInterval:30000}),d=q.currentData;
 return <Card><h3>Journal des prises en charge · 30 derniers jours</h3><p>Les clôtures métier figurent dans l’historique des alertes et dans le module source.</p>
 {q.isError?<p role="alert">Journal indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<><DataTable caption="Prises en charge" data={d.items} empty="Aucune prise en charge enregistrée." columns={[{header:"Date",accessorFn:e=>date(e.createdAt)},{header:"Agent",accessorFn:e=>e.currentAdminName??e.actorId},{header:"Alerte",accessorKey:"targetId"},{header:"Action",accessorFn:()=>"Prise en charge"}]}/><Pagination page={page} total={Math.ceil(d.summary.total/d.limit)} onChange={setPage}/></>}</Card>;
}
