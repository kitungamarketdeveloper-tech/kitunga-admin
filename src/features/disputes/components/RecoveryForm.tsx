import {useRef,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {Input} from "../../../shared/ui/input";
import {disputesApi} from "../api/disputesApi";
import {uuid} from "../model/live";
export function RecoveryForm(){
 const [id,setId]=useState(""),[confirm,setConfirm]=useState(false),[notice,setNotice]=useState("");
 const [recover,result]=disputesApi.useRecoverEscrowMutation(),lock=useRef(false);
 async function submit(){if(lock.current||!uuid(id.trim())||!confirm)return;lock.current=true;try{const r=await recover(id.trim()).unwrap();setNotice("État confirmé : "+r.status+(r.replayed?" (allocation déjà enregistrée)":""));setConfirm(false);}catch{setNotice("Reprise non confirmée. Aucune validation manuelle du paiement.");}finally{lock.current=false;}}
 return <Card><h3>Reprise d’une allocation</h3><p>Uniquement pour une capture PSP valide déjà enregistrée. Ne libère pas les fonds.</p><Input aria-label="UUID du checkout" value={id} disabled={result.isLoading} onChange={e=>{setId(e.target.value);setConfirm(false);}}/>
 {!confirm?<Button disabled={!uuid(id.trim())||result.isLoading} onClick={()=>setConfirm(true)}>Préparer la reprise</Button>:<><p>Confirmer la reprise pour ce checkout ?</p><Button disabled={result.isLoading} onClick={submit}>Confirmer</Button>{" "}<Button variant="outline" disabled={result.isLoading} onClick={()=>setConfirm(false)}>Annuler</Button></>}{notice&&<p role="status">{notice}</p>}</Card>;
}
