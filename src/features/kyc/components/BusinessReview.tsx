import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { kycApi } from "../api/kycApi";
import { LiveDocuments } from "./LiveDocuments";
import { ReviewDecision } from "./ReviewDecision";
import { ready,labels,type BusinessEntry } from "../model/live";
export function BusinessReview({entry,close}:{entry:BusinessEntry;close:()=>void}){
 const id=entry.requestId??"";
 const query=kycApi.useBusinessDossierQuery(id,{skip:!id,refetchOnMountOrArgChange:true});
 const [review,result]=kycApi.useReviewBusinessDossierMutation();
 const d=query.currentData;
 return <><Button variant="outline" onClick={close}>Retour à la file B2B</Button>
  <Card><h3>{entry.customer.businessName??entry.customer.displayName}</h3><p>{labels[entry.status]??entry.status} · {entry.customer.businessType}</p><small>Informations courantes de l’établissement ; les justificatifs sont ceux de la demande sélectionnée.</small></Card>
  {!id?<p>Dossier documentaire absent.</p>:query.isError?<p role="alert">Dossier indisponible. <Button onClick={()=>query.refetch()}>Réessayer</Button></p>:!d?<p role="status">Chargement…</p>:<>
   <LiveDocuments scope="business" id={id} documents={d.documents} canReview={entry.status==="PENDING"&&!result.isLoading}/>
   <Card><h3>Autorisation B2B</h3><p>Cette décision porte sur l’accès aux tarifs professionnels, pas sur le KYC Farmer/Rider. Une demande de complément B2B passe par un rejet motivé et une nouvelle soumission.</p>
   {entry.status==="PENDING"&&<ReviewDecision label="Approuver l’accès B2B" disabled={result.isLoading||!ready(d.documents,"business")} onConfirm={async reason=>{await review({customerId:entry.customerId,requestId:id,approved:true,reason}).unwrap();close();}}/>}
   {["PENDING","APPROVED"].includes(entry.status)&&<ReviewDecision label={entry.status==="APPROVED"?"Révoquer l’accès B2B":"Rejeter / demander un complément"} disabled={result.isLoading} onConfirm={async reason=>{await review({customerId:entry.customerId,requestId:id,approved:false,reason}).unwrap();close();}}/>}
   </Card>
  </>}
 </>;
}
