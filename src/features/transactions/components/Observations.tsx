import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {transactionsApi} from "../api/transactionsApi";
import {money,date} from "../model/live";
export function Observations({id,scope}:{id:string;scope:"payments"|"disbursements"}){
 const [page,setPage]=useState(1),q=transactionsApi.useObservationsQuery({scope,id,page}),d=q.currentData;
 return <Card><h3>Observations PSP</h3>{q.isError?<p role="alert">Historique indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<><DataTable caption="Observations réseau" data={d.items} empty="Aucune observation." columns={[{header:"Date",accessorFn:o=>date(o.createdAt)},{header:"État PSP",accessorKey:"providerState"},{header:"Référence PSP",accessorKey:"providerReference"},{header:"Montant observé",accessorFn:o=>o.observedAmount!==null&&o.observedCurrency?money(o.observedAmount,o.observedCurrency):"—"},{header:"Disposition",accessorKey:"disposition"}]}/><Pagination page={page} total={Math.ceil(d.total/d.limit)} onChange={setPage}/></>}</Card>;
}
