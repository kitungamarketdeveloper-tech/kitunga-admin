import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {Pagination} from "../../../shared/ui/pagination";
import {DataTable} from "../../../shared/ui/data-table";
import {catalogApi} from "../api/catalogApi";
import {amount,date} from "../model/live";
export function PriceHistory({id}:{id:string}){
 const [page,setPage]=useState(1);
 const query=catalogApi.useProductPricesQuery({id,page});
 return <Card><h3>Tarifs B2C / B2B et historique</h3><p>Prix par conditionnement et palier. Les devises ne sont pas additionnées.</p>
  {query.isError?<p role="alert">Tarifs indisponibles. <Button onClick={()=>query.refetch()}>Réessayer</Button></p>:!query.currentData?<p>Chargement…</p>:<>
   <DataTable caption="Tarifs" data={query.currentData.items} empty="Aucun tarif." columns={[
    {header:"Segment",accessorKey:"segment"},{header:"Conditionnement",accessorFn:p=>p.saleUnit+" = "+p.stockPerSale+" "+p.stockUnit},
    {header:"Paliers",cell:({row})=>row.original.tiers.map(t=><p key={t.minQuantity}>Dès {t.minQuantity} : {amount(t.unitAmount,row.original.currency)}</p>)},
    {header:"État",accessorFn:p=>p.current?"Courant":"Archivé"},{header:"Date",accessorFn:p=>date(p.createdAt)}
   ]}/><Pagination page={page} total={Math.ceil(query.currentData.total/query.currentData.limit)} onChange={setPage}/>
  </>}
 </Card>;
}
