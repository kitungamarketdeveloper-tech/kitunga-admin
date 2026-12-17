import {useRef,useState} from "react";
import {Button} from "../../../shared/ui/button";
import {Card} from "../../../shared/ui/card";
import {Textarea} from "../../../shared/ui/textarea";
import {transactionsApi} from "../api/transactionsApi";
import {mayRefund,validNote,type Payment} from "../model/live";
export function PaymentActions({payment,can}:{payment:Payment;can:(p:string)=>boolean}){
 const [refresh,r]=transactionsApi.useRefreshPaymentMutation(),[refund,f]=transactionsApi.useRequestRefundMutation();
 const [reason,setReason]=useState(""),[message,setMessage]=useState(""),[confirm,setConfirm]=useState(false),[uncertain,setUncertain]=useState(false);
 const lock=useRef(false),intent=useRef<{reason:string;id:string}|null>(null),busy=r.isLoading||f.isLoading;
 async function act(kind:"refresh"|"refund"){
  if(lock.current||kind==="refresh"&&!can("payments.refresh")||kind==="refund"&&(uncertain||!confirm||!mayRefund(payment,can("disbursements.manage"))||!validNote(reason)))return;
  lock.current=true;setMessage("");
  try{if(kind==="refresh"){await refresh(payment.id).unwrap();setMessage("Vérification réseau enregistrée. Consultez le résultat et les observations.");}
   else{const note=reason.trim();if(intent.current?.reason!==note)intent.current={reason:note,id:crypto.randomUUID()};const d=await refund({id:payment.id,requestId:intent.current.id,reason:note}).unwrap();setMessage("Réservation de remboursement enregistrée ; transmission par un second administrateur.");setConfirm(false);if(can("disbursements.read"))location.hash="#/transactions/decaissements/"+d.id;}
  }catch{if(kind==="refund"){setUncertain(true);setConfirm(false);}setMessage("Opération non confirmée. Actualisez le registre avant de réessayer ; aucune réémission automatique.");}finally{lock.current=false;}
 }
 return <Card><h3>Contrôle du paiement</h3>{can("payments.refresh")&&<Button disabled={busy} onClick={()=>act("refresh")}>Interroger le PSP</Button>}
 {!uncertain&&mayRefund(payment,can("disbursements.manage"))&&<><p>Réservation d’un remboursement intégral, uniquement si le serveur confirme une capture tardive non allouée et un checkout annulé ou expiré. Aucun changement de destination.</p>
 <Textarea aria-label="Motif du remboursement" value={reason} maxLength={500} disabled={busy||confirm} onChange={e=>setReason(e.target.value)}/>
 {!confirm?<Button disabled={busy||!validNote(reason)} onClick={()=>setConfirm(true)}>Préparer le remboursement</Button>:<><p>Confirmer la réservation de la totalité du paiement ?</p><Button disabled={busy} onClick={()=>act("refund")}>Confirmer la réservation</Button>{" "}<Button variant="outline" disabled={busy} onClick={()=>setConfirm(false)}>Annuler</Button></>}</>}
 {uncertain&&<p role="alert">Nouvelle réservation désactivée sur cet écran après un résultat incertain. Vérifiez le registre des décaissements.</p>}{message&&<p role="status">{message}</p>}</Card>;
}
