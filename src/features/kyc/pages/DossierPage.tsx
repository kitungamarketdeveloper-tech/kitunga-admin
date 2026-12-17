import { ArrowLeft } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { kycApi } from "../api/kycApi";
import { LiveDocuments } from "../components/LiveDocuments";
import { ReviewDecision } from "../components/ReviewDecision";
import { labels,roleLabel,name,date,ready } from "../model/live";
export function DossierPage({id,can}:{id:string;can:(key:string)=>boolean}){
 const query=kycApi.useKycDossierQuery(id,{refetchOnMountOrArgChange:true});
 const [review,result]=kycApi.useReviewKycDossierMutation();
 const d=query.currentData;
 const editable=!!d&&d.status==="PENDING"&&d.policyVersion===2&&can("kyc.review");
 return <div className="kyc"><div className="kyc-head"><Button variant="ghost" asChild><a href="#/inscriptions"><ArrowLeft/>Retour</a></Button><h1>Détail du dossier</h1></div>
  <div className="kyc-body dossier">
   {query.isError?<p role="alert">Dossier indisponible. <Button onClick={()=>query.refetch()}>Réessayer</Button></p>:!d?<p role="status">Chargement…</p>:<>
    <div className="kyc-title"><h2>{name(d)}</h2><b>{labels[d.status]??d.status}</b></div>
    <Card><h3>Instantané du profil à la soumission</h3><dl>
     <dt>Profil</dt><dd>{roleLabel(d.role)}</dd><dt>Soumis le</dt><dd>{date(d.createdAt)}</dd>
     <dt>Révision</dt><dd>{d.revision} · Politique v{d.policyVersion}</dd>
     {d.profileSnapshot?.farmName&&<><dt>Exploitation</dt><dd>{d.profileSnapshot.farmName}</dd></>}
     {d.profileSnapshot?.commune&&<><dt>Commune</dt><dd>{d.profileSnapshot.commune}</dd></>}
     {d.profileSnapshot?.vehicleType&&<><dt>Véhicule</dt><dd>{d.profileSnapshot.vehicleType}</dd></>}
    </dl>
    {d.previousRequestId&&<p><a href={"#/inscriptions/"+d.previousRequestId}>Dossier précédent</a></p>}
    {can("users.read")&&<a href={"#/utilisateurs/"+d.userId}>Consulter le compte</a>}
    {d.reviewedAt&&<p>Décision du {date(d.reviewedAt)} · {d.reviewReason}</p>}</Card>
    <LiveDocuments scope="partner" id={id} documents={d.documents} legacy={d.policyVersion<2&&!d.documents.length} canReview={editable&&!result.isLoading}/>
    <Card><h3>Décision globale</h3>
     {editable?<><p>Toutes les pièces soumises, même facultatives, doivent être approuvées. Le backend vérifie le profil et sa révision. La validation ne vaut pas vérification du compte de versement.</p>
      <div className="live-review-actions">{(["APPROVED","CHANGES_REQUESTED","REJECTED"] as const).map(decision=><ReviewDecision key={decision} label={labels[decision]} disabled={result.isLoading||(decision==="APPROVED"&&!ready(d.documents,"partner",d.role,d.profileSnapshot?.vehicleType))} onConfirm={reason=>review({id,decision,reason}).unwrap()}/>)}</div>
     </>:<p>Consultation seule : dossier clôturé, historique ou droits insuffisants.</p>}
    </Card>
   </>}
  </div></div>;
}
