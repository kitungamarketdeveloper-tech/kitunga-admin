import {useRef,useState} from "react";
import {Button} from "../../../shared/ui/button";
import {Input} from "../../../shared/ui/input";
import {Textarea} from "../../../shared/ui/textarea";
import {Dialog,DialogContent,DialogTitle,DialogDescription} from "../../../shared/ui/dialog";
import {disputesApi} from "../api/disputesApi";
import {uuid,validReason} from "../model/live";
export function OpenCaseForm({close,initialOrder=""}:{close:()=>void;initialOrder?:string}){
 const [orderId,setOrder]=useState(initialOrder),[reason,setReason]=useState(""),[notice,setNotice]=useState("");
 const [open,result]=disputesApi.useOpenCaseMutation(),lock=useRef(false);
 async function submit(){if(lock.current||!uuid(orderId.trim())||!validReason(reason))return;lock.current=true;
 try{const d=await open({orderId:orderId.trim(),reason:reason.trim()}).unwrap();close();location.hash="#/litiges/"+d.id;}
 catch{setNotice("Ouverture non confirmée. Vérifiez la commande et son séquestre.");}finally{lock.current=false;}}
 return <Dialog open onOpenChange={v=>{if(!v&&!result.isLoading)close();}}><DialogContent className="ds-modal live-dispute-drawer">
 <DialogTitle>Ouvrir un litige</DialogTitle><DialogDescription>Un seul dossier ouvert par commande Farmer. Le serveur vérifie le séquestre.</DialogDescription>
 <form onSubmit={e=>{e.preventDefault();void submit();}}>
 <label>UUID de la commande Farmer<Input value={orderId} onChange={e=>setOrder(e.target.value)} disabled={result.isLoading}/></label>
 <label>Motif<Textarea value={reason} maxLength={2000} onChange={e=>setReason(e.target.value)} disabled={result.isLoading}/></label>
 {notice&&<p role="alert">{notice}</p>}<Button type="submit" disabled={result.isLoading||!uuid(orderId.trim())||!validReason(reason)}>Confirmer l’ouverture</Button>{" "}<Button type="button" variant="outline" disabled={result.isLoading} onClick={close}>Annuler</Button></form>
 </DialogContent></Dialog>;
}
