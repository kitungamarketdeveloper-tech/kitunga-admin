import {useRef,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {Input} from "../../../shared/ui/input";
import {Textarea} from "../../../shared/ui/textarea";
import {catalogApi} from "../api/catalogApi";
import type {Product} from "../model/live";
export function ProductModeration({product}:{product:Product}){
 const [reason,setReason]=useState(""),[rank,setRank]=useState(""),[notice,setNotice]=useState("");
 const [moderate,m]=catalogApi.useModerateProductMutation(),[feature,f]=catalogApi.useFeatureProductMutation();
 const lock=useRef(false),busy=m.isLoading||f.isLoading;
 async function run(action:()=>Promise<unknown>){if(lock.current)return;lock.current=true;try{await action();setNotice("Modification confirmée.");setReason("");setRank("");}catch{setNotice("Modification non confirmée. Actualisez la fiche.");}finally{lock.current=false;}}
 return <Card><h3>Modération et mise en avant</h3><p>Motif obligatoire. Le déblocage ne republie pas automatiquement le produit : le Farmer doit le republier.</p>
  {product.moderationReason&&<p>Dernier motif : {product.moderationReason}</p>}
  <Textarea aria-label="Motif de modération" maxLength={500} value={reason} onChange={e=>setReason(e.target.value)}/>
  <Button disabled={busy||reason.trim().length<5} onClick={()=>run(()=>moderate({id:product.id,blocked:!product.blocked,reason:reason.trim()}).unwrap())}>{product.blocked?"Confirmer le déblocage":"Confirmer le blocage"}</Button>
  <p>Priorité actuelle : {product.featuredRank??"Non mise en avant"}</p>
  <Input type="number" min={0} max={10000} aria-label="Priorité éditoriale" value={rank} onChange={e=>setRank(e.target.value)}/>
  <Button disabled={busy||product.blocked||product.publicationStatus!=="PUBLISHED"||rank.trim()===""||!Number.isInteger(Number(rank))||Number(rank)<0||Number(rank)>10000} onClick={()=>run(()=>feature({id:product.id,rank:Number(rank)}).unwrap())}>Mettre en avant</Button>{" "}
  <Button variant="outline" disabled={busy||product.featuredRank==null} onClick={()=>run(()=>feature({id:product.id,rank:null}).unwrap())}>Retirer la mise en avant</Button>
  {notice&&<p role="status">{notice}</p>}
 </Card>;
}
