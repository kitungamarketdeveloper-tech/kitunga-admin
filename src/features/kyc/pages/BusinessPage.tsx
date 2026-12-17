import { useState } from "react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Pagination } from "../../../shared/ui/pagination";
import { kycApi } from "../api/kycApi";
import { labels,date,type BusinessEntry } from "../model/live";
import { BusinessReview } from "../components/BusinessReview";
export function BusinessPage({canPartners}:{canPartners:boolean}){
 const [page,setPage]=useState(1),[status,setStatus]=useState("PENDING"),[selected,setSelected]=useState<BusinessEntry|null>(null);
 const query=kycApi.useBusinessRegisterQuery({page,limit:20,status});
 return <div className="kyc"><div className="kyc-head"><div><h1>Dossiers professionnels B2B</h1><small>Validation des acheteurs professionnels</small></div></div><div className="kyc-body dossier">
  {canPartners&&<Button variant="outline" asChild><a href="#/inscriptions">Dossiers Farmer / Rider</a></Button>}
  {selected?<BusinessReview key={selected.requestId??selected.customerId} entry={selected} close={()=>{setSelected(null);setPage(1);}}/>:
   <Card><NativeSelect aria-label="Statut B2B" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}>{["PENDING","APPROVED","REJECTED","REVOKED"].map(s=><option key={s} value={s}>{labels[s]}</option>)}</NativeSelect>
    {query.isError?<p role="alert">File indisponible. <Button onClick={()=>query.refetch()}>Réessayer</Button></p>:!query.currentData?<p role="status">Chargement…</p>:<>
     <p>{query.currentData.total} dossier(s)</p>
     {query.currentData.items.map(entry=><section className="live-proof" key={entry.customerId}><b>{entry.customer.businessName??entry.customer.displayName}</b><p>{entry.customer.businessType} · {date(entry.submittedAt)}</p><Button onClick={()=>setSelected(entry)}>Examiner</Button></section>)}
     <Pagination page={page} total={Math.ceil(query.currentData.total/query.currentData.limit)} onChange={setPage}/>
    </>}
   </Card>}
 </div></div>;
}
