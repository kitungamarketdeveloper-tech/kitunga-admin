import {useRef,useState} from "react";
import {Button} from "../../../shared/ui/button";
import {Input} from "../../../shared/ui/input";
import {NativeSelect} from "../../../shared/ui/native-select";
import {Dialog,DialogContent,DialogTitle,DialogDescription} from "../../../shared/ui/dialog";
import {riderPayApi} from "../api/riderPayApi";
import {minor,money,type Currency} from "../model/live";
export function RuleEditor({close}:{close:()=>void}){
 const [currency,setCurrency]=useState<Currency>("USD"),[amount,setAmount]=useState(""),[confirm,setConfirm]=useState(false),[notice,setNotice]=useState("");
 const [save,result]=riderPayApi.useSaveRuleMutation(),lock=useRef(false),value=minor(amount);
 async function submit(){if(!value||!confirm||lock.current)return;lock.current=true;try{await save({currency,amount:value}).unwrap();close();}catch{setNotice("Enregistrement non confirmé. Vérifiez les barèmes avant de réessayer.");}finally{lock.current=false;}}
 return <Dialog open onOpenChange={v=>{if(!v&&!result.isLoading)close();}}><DialogContent className="live-rider-drawer"><DialogTitle>Nouveau forfait</DialogTitle><DialogDescription>Activation immédiate, sans effet rétroactif. Le barème précédent de cette devise est archivé.</DialogDescription>
 <label>Devise<NativeSelect value={currency} disabled={confirm||result.isLoading} onChange={e=>setCurrency(e.target.value as Currency)}><option>USD</option><option>CDF</option></NativeSelect></label>
 <label>Montant par mission<Input inputMode="decimal" value={amount} disabled={confirm||result.isLoading} onChange={e=>setAmount(e.target.value)}/></label>
 {!confirm?<Button disabled={!value||result.isLoading} onClick={()=>setConfirm(true)}>Vérifier le forfait</Button>:<><p>Confirmer {value&&money(value,currency)} par mission pour les prochaines affectations ?</p><Button disabled={result.isLoading} onClick={submit}>Activer</Button><Button variant="outline" disabled={result.isLoading} onClick={()=>setConfirm(false)}>Modifier</Button></>}
 {notice&&<p role="alert">{notice}</p>}</DialogContent></Dialog>;
}
