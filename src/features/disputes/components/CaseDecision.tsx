import {useRef,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {Textarea} from "../../../shared/ui/textarea";
import {NativeSelect} from "../../../shared/ui/native-select";
import {disputesApi} from "../api/disputesApi";
import {mayApprove,validReason,labels,date,type Detail} from "../model/live";
export function CaseDecision({file,actorId,can}:{file:Detail;actorId:string;can:(p:string)=>boolean}){
 const [action,setAction]=useState<"DISMISS"|"REFUND_REVIEW">("REFUND_REVIEW"),[reason,setReason]=useState(""),[confirm,setConfirm]=useState(false),[notice,setNotice]=useState("");
 const [propose,p]=disputesApi.useProposeCaseMutation(),[approve,a]=disputesApi.useApproveCaseMutation(),lock=useRef(false);
 const allowed=mayApprove(file,actorId,can("disputes.approve")),busy=p.isLoading||a.isLoading;
 async function run(mode:"propose"|"approve"){if(lock.current)return;if(mode==="propose"&&(!can("disputes.manage")||file.status!=="OPEN"||file.decision||!validReason(reason)))return;if(mode==="approve"&&(!allowed||!confirm))return;
 lock.current=true;setNotice("");try{if(mode==="propose")await propose({id:file.id,action,reason:reason.trim()}).unwrap();else await approve(file.id).unwrap();setNotice("Décision enregistrée. Aucun transfert automatique.");setReason("");setConfirm(false);}catch{setNotice("Décision non confirmée. Actualisez le dossier.");}finally{lock.current=false;}}
 return <Card><h3>Instruction et double contrôle</h3><p>Une proposition n’exécute aucun mouvement financier. L’instruction de remboursement approuvée maintient le dossier ouvert.</p>
 {file.decision?<><dl><dt>Décision</dt><dd>{labels[file.decision.action]}</dd><dt>Motif</dt><dd>{file.decision.reason}</dd><dt>Proposée par</dt><dd>{file.decision.proposedBy}</dd><dt>Approbation</dt><dd>{file.decision.approvedAt?date(file.decision.approvedAt):"En attente"}</dd></dl>
 {allowed&&(!confirm?<Button disabled={busy} onClick={()=>setConfirm(true)}>Examiner et approuver</Button>:<><p>Confirmer la décision proposée par un autre administrateur ?</p><Button disabled={busy} onClick={()=>run("approve")}>Confirmer l’approbation</Button>{" "}<Button variant="outline" disabled={busy} onClick={()=>setConfirm(false)}>Annuler</Button></>)}
 {!file.decision.approvedAt&&file.decision.proposedBy===actorId&&<p>Un autre administrateur habilité doit approuver.</p>}{file.decision.action==="RELEASE_VERIFIED"&&<p>Libération forcée indisponible.</p>}</>:
 file.status==="OPEN"&&can("disputes.manage")?<><NativeSelect aria-label="Décision proposée" value={action} disabled={busy} onChange={e=>setAction(e.target.value as typeof action)}><option value="REFUND_REVIEW">Instruction de remboursement</option><option value="DISMISS">Clôture sans mouvement de fonds</option></NativeSelect>
 <Textarea aria-label="Motif de décision" value={reason} maxLength={2000} disabled={busy} onChange={e=>setReason(e.target.value)}/><Button disabled={busy||!validReason(reason)} onClick={()=>run("propose")}>Enregistrer la proposition</Button></>:<p>Consultation seule.</p>}
 {notice&&<p role="status">{notice}</p>}</Card>;
}
