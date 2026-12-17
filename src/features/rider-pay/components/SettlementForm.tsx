import {useRef,useState} from "react";
import {Button} from "../../../shared/ui/button";
import {Input} from "../../../shared/ui/input";
import {NativeSelect} from "../../../shared/ui/native-select";
import {Dialog,DialogContent,DialogTitle,DialogDescription} from "../../../shared/ui/dialog";
import {riderPayApi} from "../api/riderPayApi";
import {date,eligibleSelection,money,paidAtValid,type Earning,type SettlementInput} from "../model/live";
export function SettlementForm({rows,close,done}:{rows:Earning[];close:()=>void;done:()=>void}){
 const [method,setMethod]=useState<"BANK"|"CASH">("BANK"),[reference,setRef]=useState(""),[proof,setProof]=useState(""),[paid,setPaid]=useState(""),[confirmed,setConfirmed]=useState(false),[notice,setNotice]=useState("");
 const [settle,result]=riderPayApi.useSettleMutation(),lock=useRef(false),request=useRef<{key:string;id:string}|null>(null);
 const valid=eligibleSelection(rows)&&reference.trim().length>=3&&reference.trim().length<=128&&proof.trim().length>=3&&proof.trim().length<=500&&paidAtValid(paid+"+01:00",rows);
 async function submit(){if(!valid||!confirmed||lock.current)return;lock.current=true;try{
 const body:Omit<SettlementInput,"requestId">={riderId:rows[0].riderId,currency:rows[0].currency,missionIds:rows.map(r=>r.missionId).sort(),method,reference:reference.trim(),proofReference:proof.trim(),paidAt:new Date(paid+"+01:00").toISOString()};
 const key=JSON.stringify(body);if(request.current?.key!==key)request.current={key,id:crypto.randomUUID()};
 await settle({...body,requestId:request.current.id}).unwrap();done();close();
 }catch{setNotice("Règlement non confirmé. Vérifiez le registre et les justificatifs avant de réessayer.");}finally{lock.current=false;}}
 const busy=result.isLoading||confirmed;
 return <Dialog open onOpenChange={v=>{if(!v&&!result.isLoading)close();}}><DialogContent className="live-rider-drawer"><DialogTitle>Enregistrer un règlement externe</DialogTitle><DialogDescription>Uniquement un paiement déjà effectué et vérifié. Cette opération ne déclenche aucun virement.</DialogDescription>
 <p>Rider : {rows[0]?.riderId} · {rows.length} mission(s)</p><h3>{rows.length?money(rows.reduce((n,r)=>n+BigInt(r.amount),0n).toString(),rows[0].currency):"—"}</h3>
 <details><summary>Missions sélectionnées</summary>{rows.map(r=><p key={r.missionId}>{r.missionId} · {date(r.earnedAt)}</p>)}</details>
 <label>Mode de règlement<NativeSelect value={method} disabled={busy} onChange={e=>setMethod(e.target.value as typeof method)}><option value="BANK">Banque</option><option value="CASH">Espèces</option></NativeSelect></label>
 <label>Référence unique du paiement<Input value={reference} maxLength={128} disabled={busy} onChange={e=>setRef(e.target.value)}/></label>
 <label>Référence du justificatif vérifié<Input value={proof} maxLength={500} disabled={busy} onChange={e=>setProof(e.target.value)}/></label>
 <label>Date et heure de paiement (Kinshasa, UTC+1)<Input type="datetime-local" value={paid} disabled={busy} onChange={e=>setPaid(e.target.value)}/></label>
 {!confirmed?<Button disabled={!valid||result.isLoading} onClick={()=>setConfirmed(true)}>Vérifier et confirmer</Button>:<><p>Je confirme que le paiement a déjà été effectué et que le justificatif a été contrôlé. L’écriture comptable est définitive.</p><Button disabled={result.isLoading||!valid} onClick={submit}>Enregistrer le règlement</Button><Button variant="outline" disabled={result.isLoading} onClick={()=>setConfirmed(false)}>Modifier</Button></>}
 {notice&&<p role="alert">{notice}</p>}</DialogContent></Dialog>;
}
