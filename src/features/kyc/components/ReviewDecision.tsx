import { useRef,useState } from "react";
import { Button } from "../../../shared/ui/button";
import { Textarea } from "../../../shared/ui/textarea";
import { validReason } from "../model/live";
export function ReviewDecision({ label,disabled=false,onConfirm }: {label:string;disabled?:boolean;onConfirm:(reason:string)=>Promise<unknown>}) {
 const [open,setOpen]=useState(false),[reason,setReason]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const locked=useRef(false);
 async function submit(){
  if(locked.current||disabled||!validReason(reason))return;
  locked.current=true;setBusy(true);setMessage("");
  try{await onConfirm(reason.trim());setOpen(false);setReason("");setMessage("Décision confirmée par le serveur.");}
  catch{setMessage("Décision non confirmée. Actualisez le dossier avant de réessayer.");}
  finally{locked.current=false;setBusy(false);}
 }
 return <div className="live-review">
  {!open?<Button variant="outline" disabled={disabled} onClick={()=>{setOpen(true);setMessage("");}}>{label}</Button>:<>
   <p>Confirmer : {label}</p><Textarea aria-label={"Motif : "+label} value={reason} maxLength={500} disabled={busy} onChange={e=>setReason(e.target.value)}/>
   <Button disabled={busy||disabled||!validReason(reason)} onClick={submit}>Confirmer</Button>{" "}
   <Button variant="outline" disabled={busy} onClick={()=>{setOpen(false);setReason("");}}>Annuler</Button>
  </>}
  {message&&<p role="status">{message}</p>}
 </div>;
}
