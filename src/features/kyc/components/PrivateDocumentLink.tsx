import { useEffect,useRef,useState } from "react";
import { Button } from "../../../shared/ui/button";
import { kycApi } from "../api/kycApi";
import { signedHttps,type Scope } from "../model/live";
export function PrivateDocumentLink({scope,id,documentId}:{scope:Scope;id:string;documentId?:string}) {
 const [request,result]=kycApi.useRequestKycLinkMutation();
 const [link,setLink]=useState(""),[message,setMessage]=useState("");
 const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;clearTimeout(timer.current);};},[]);
 async function get(){
  setLink("");setMessage("");clearTimeout(timer.current);
  try{
   const data=await request({scope,id,documentId}).unwrap();
   if(!alive.current)return;
   if(!signedHttps(data.url)||!Number.isFinite(data.expiresIn)||data.expiresIn<=0)throw new Error("invalid link");
   setLink(data.url);
   timer.current=setTimeout(()=>{setLink("");setMessage("Lien expiré. Demandez un nouvel accès.");},Math.min(55,data.expiresIn)*1000);
  }catch{if(alive.current)setMessage("Justificatif indisponible ou accès refusé.");}
  finally{result.reset();}
 }
 return <div className="private-document">
  <Button variant="outline" disabled={result.isLoading} onClick={get}>{result.isLoading?"Autorisation…":"Obtenir un accès privé"}</Button>
  {link&&<a className="kyc-link" href={link} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" onClick={()=>{setTimeout(()=>{if(alive.current)setLink("");},0);}}>Ouvrir / télécharger la pièce</a>}
  {message&&<small role="status">{message}</small>}
 </div>;
}
