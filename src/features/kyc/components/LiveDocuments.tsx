import { Card } from "../../../shared/ui/card";
import { kycApi } from "../api/kycApi";
import { PrivateDocumentLink } from "./PrivateDocumentLink";
import { ReviewDecision } from "./ReviewDecision";
import { kinds,labels,date,type Scope,type Document } from "../model/live";
export function LiveDocuments({scope,id,documents,canReview,legacy=false}:{scope:Scope;id:string;documents:Document[];canReview:boolean;legacy?:boolean}) {
 const [review,result]=kycApi.useReviewKycDocumentMutation();
 return <Card className="proofs"><h3>Pièces justificatives</h3>
  <small>Accès journalisé, liens privés de courte durée. Les originaux sont conservés.</small>
  {documents.map(doc=><section className="live-proof" key={doc.id}>
   <b>{kinds[doc.kind]??doc.kind}</b> · {labels[doc.status]??doc.status} {doc.required?"· Obligatoire":""}
   {doc.media&&<p>{doc.media.mime} · {Math.ceil(doc.media.size/1024)} Kio</p>}
   {doc.reviewedAt&&<p>{date(doc.reviewedAt)} · {doc.reason}</p>}
   <PrivateDocumentLink scope={scope} id={id} documentId={doc.id}/>
   {canReview&&<div className="live-review-actions">
    {(["APPROVED","REJECTED"] as const).filter(d=>d!==doc.status).map(decision=><ReviewDecision key={decision} label={decision==="APPROVED"?"Approuver la pièce":"Rejeter la pièce"} disabled={result.isLoading} onConfirm={reason=>review({scope,id,documentId:doc.id,decision,reason}).unwrap()}/>)}
   </div>}
  </section>)}
  {legacy&&<PrivateDocumentLink scope="partner" id={id}/>}
  {!documents.length&&!legacy&&<p>Aucun document enregistré.</p>}
 </Card>;
}
