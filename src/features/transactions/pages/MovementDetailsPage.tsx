import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {transactionsApi} from "../api/transactionsApi";
import {money,date,labels} from "../model/live";
import {Observations} from "../components/Observations";
import {PaymentActions} from "../components/PaymentActions";
import {DisbursementActions} from "../components/DisbursementActions";
export function MovementDetailsPage({id,scope,actorId,can}:{id:string;scope:"payments"|"disbursements";actorId:string;can:(p:string)=>boolean}){
 const pay=transactionsApi.usePaymentQuery(id,{skip:scope!=="payments",refetchOnMountOrArgChange:true}),out=transactionsApi.useDisbursementQuery(id,{skip:scope!=="disbursements",refetchOnMountOrArgChange:true});
 const q=scope==="payments"?pay:out,p=pay.currentData,d=out.currentData;
 if(q.isError)return <p role="alert">Mouvement indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>;
 if(!q.currentData)return <p>Chargement…</p>;
 return <div className="live-finance">
 {scope==="payments"&&p&&<><Card><h2>Encaissement · {labels[p.state]??p.state}</h2><dl><dt>Identifiant</dt><dd>{p.id}</dd><dt>Checkout</dt><dd>{p.checkoutId}</dd><dt>Opérateur</dt><dd>{p.operatorCode}</dd><dt>Montant</dt><dd>{money(p.amount,p.currency)}</dd><dt>PSP</dt><dd>{p.provider}</dd><dt>Référence PSP</dt><dd>{p.providerReference??"—"}</dd><dt>Créé le</dt><dd>{date(p.createdAt)}</dd><dt>Capture</dt><dd>{date(p.capturedAt)}</dd></dl>{can("ledger.read")&&p.journalId&&<a href={"#/transactions/comptabilite/"+p.journalId}>Écriture de capture</a>}</Card><PaymentActions payment={p} can={can}/></>}
 {scope==="disbursements"&&d&&<><Card><h2>{labels[d.kind]} · {labels[d.state]??d.state}</h2><dl><dt>Identifiant</dt><dd>{d.id}</dd><dt>Titulaire</dt><dd>{d.ownerId}</dd><dt>Brut</dt><dd>{money(d.gross,d.currency)}</dd><dt>Frais</dt><dd>{money(d.fee,d.currency)}</dd><dt>Net</dt><dd>{money(d.net,d.currency)}</dd><dt>PSP</dt><dd>{d.provider}</dd><dt>Référence PSP</dt><dd>{d.providerReference??"—"}</dd><dt>Motif</dt><dd>{d.reason??"—"}</dd><dt>Demandé par</dt><dd>{d.requestedBy}</dd><dt>Transmis par</dt><dd>{d.dispatchedBy??"—"}</dd><dt>Création</dt><dd>{date(d.createdAt)}</dd><dt>Règlement</dt><dd>{date(d.settledAt)}</dd></dl>
 {can("payments.read")&&d.paymentId&&<p><a href={"#/transactions/paiements/"+d.paymentId}>Paiement original</a></p>}
 {can("ledger.read")&&d.reserveJournalId&&<p><a href={"#/transactions/comptabilite/"+d.reserveJournalId}>Écriture de réservation</a></p>}{can("ledger.read")&&d.finalJournalId&&<p><a href={"#/transactions/comptabilite/"+d.finalJournalId}>Écriture finale</a></p>}</Card><DisbursementActions item={d} actorId={actorId} can={can}/></>}
 <Observations id={id} scope={scope}/></div>;
}
