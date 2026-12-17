import {useRef,useState} from "react";
import {Button} from "../../../shared/ui/button";
import {Textarea} from "../../../shared/ui/textarea";
import {transactionsApi} from "../api/transactionsApi";
import {validNote,date,type Finding} from "../model/live";
export function FindingReview({finding,canReview}:{finding:Finding;canReview:boolean}){
 const [note,setNote]=useState(""),[notice,setNotice]=useState(""),[review,result]=transactionsApi.useReviewFindingMutation(),lock=useRef(false);
 async function submit(){if(lock.current||!canReview||finding.review||!validNote(note))return;lock.current=true;try{await review({id:finding.id,note:note.trim()}).unwrap();setNote("");setNotice("Examen enregistré, sans correction financière.");}catch{setNotice("Examen non confirmé. Actualisez.");}finally{lock.current=false;}}
 return <div className="ds-entry"><h3>{finding.code} · {finding.direction}</h3><p>{finding.subjectKey} · {date(finding.createdAt)}</p><small>Identifiant de l’écart : {finding.id}</small><details><summary>Éléments de comparaison</summary><pre>{JSON.stringify(finding.evidence,null,2)}</pre></details>
 {finding.review?<p>Examiné : {finding.review.note} · {date(finding.review.createdAt)}</p>:canReview?<><Textarea aria-label="Note d’examen" maxLength={500} disabled={result.isLoading} value={note} onChange={e=>setNote(e.target.value)}/><Button disabled={result.isLoading||!validNote(note)} onClick={submit}>Enregistrer l’examen</Button></>:<p>Non examiné</p>}{notice&&<p role="status">{notice}</p>}</div>;
}
