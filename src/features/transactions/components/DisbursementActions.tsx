import {useRef,useState} from "react";
import {Button} from "../../../shared/ui/button";
import {Card} from "../../../shared/ui/card";
import {transactionsApi} from "../api/transactionsApi";
import {mayDispatch,mayCancel,mayRefresh,type Disbursement} from "../model/live";
type Action="dispatch"|"refresh"|"cancel";
export function DisbursementActions({item,actorId,can}:{item:Disbursement;actorId:string;can:(p:string)=>boolean}){
 const [run,result]=transactionsApi.useDisbursementActionMutation(),[action,setAction]=useState<Action|null>(null),[notice,setNotice]=useState(""),[uncertain,setUncertain]=useState(false),lock=useRef(false);
 const allowed=(a:Action)=>a==="dispatch"?!uncertain&&mayDispatch(item,actorId,can("disbursements.dispatch")):a==="cancel"?!uncertain&&mayCancel(item,can("disbursements.manage")):can("disbursements.dispatch")&&mayRefresh(item);
 async function submit(){if(!action||!allowed(action)||lock.current)return;lock.current=true;try{await run({id:item.id,action}).unwrap();setNotice("Réponse enregistrée. Consultez le nouvel état et les observations.");setAction(null);setUncertain(false);}catch{setUncertain(true);setAction(null);setNotice("Résultat non confirmé. Vérifiez le statut avant toute autre action.");}finally{lock.current=false;}}
 const names:Record<Action,string>={dispatch:"Transmettre au PSP",refresh:"Vérifier le statut PSP",cancel:"Annuler avant transmission"};
 return <Card><h3>Actions contrôlées</h3><p>Un timeout ne prouve pas un échec. Aucun transfert ne doit être réémis lorsque le résultat est incertain.</p>
 {item.kind==="REFUND"&&item.state==="RESERVED"&&item.requestedBy===actorId&&<p>Un second administrateur habilité doit transmettre ce remboursement.</p>}
 {!action?<div className="ds-row">{(["dispatch","refresh","cancel"] as const).filter(allowed).map(a=><Button key={a} disabled={result.isLoading} onClick={()=>setAction(a)}>{names[a]}</Button>)}</div>:<><p>Confirmer : {names[action]} ?</p><Button disabled={result.isLoading||!allowed(action)} onClick={submit}>Confirmer</Button>{" "}<Button variant="outline" disabled={result.isLoading} onClick={()=>setAction(null)}>Annuler</Button></>}{uncertain&&<p role="alert">Transmission ou annulation bloquée sur cet écran après un résultat non confirmé. Consultez le statut serveur et les observations avant de reprendre le dossier.</p>}{notice&&<p role="status">{notice}</p>}</Card>;
}
