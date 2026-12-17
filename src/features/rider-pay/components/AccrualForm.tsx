import {useRef,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Input} from "../../../shared/ui/input";
import {Button} from "../../../shared/ui/button";
import {riderPayApi} from "../api/riderPayApi";
import {uuid,money} from "../model/live";
export function AccrualForm({initial="",readMission}:{initial?:string;readMission:boolean}){
 const [id,setId]=useState(initial),[confirm,setConfirm]=useState(false),[notice,setNotice]=useState("");
 const [accrue,result]=riderPayApi.useAccrueMutation(),lock=useRef(false);
 async function submit(){if(!uuid(id.trim())||!confirm||lock.current)return;lock.current=true;try{const e=await accrue(id.trim()).unwrap();setNotice("Droit acquis confirmé : "+money(e.amount,e.currency)+". Aucun décaissement.");setConfirm(false);}catch{setNotice("Acquisition non confirmée : vérifiez la livraison, les incidents, le séquestre et le barème historique.");}finally{lock.current=false;}}
 return <Card><h3>Reconnaître un gain par mission</h3><p>Conditions vérifiées par le serveur : livraison OTP, séquestre libéré, aucun incident non résolu et forfait historique applicable. Rejeu sans double crédit.</p>
 <Input aria-label="Identifiant de mission" placeholder="UUID de la mission" value={id} disabled={result.isLoading||confirm} onChange={e=>setId(e.target.value)}/>
 {readMission&&uuid(id.trim())&&<p><a href={"#/missions/"+id.trim()}>Consulter la mission</a></p>}
 {!confirm?<Button disabled={!uuid(id.trim())||result.isLoading} onClick={()=>setConfirm(true)}>Préparer l’acquisition</Button>:<><p>Confirmer la reconnaissance du droit comptable pour cette mission ?</p><Button disabled={result.isLoading} onClick={submit}>Confirmer</Button>{" "}<Button variant="outline" disabled={result.isLoading} onClick={()=>setConfirm(false)}>Annuler</Button></>}{notice&&<p role="status">{notice}</p>}</Card>;
}
