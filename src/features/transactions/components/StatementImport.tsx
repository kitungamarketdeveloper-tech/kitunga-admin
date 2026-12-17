import {useRef,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {Textarea} from "../../../shared/ui/textarea";
import {transactionsApi} from "../api/transactionsApi";
import {parseStatement,type Statement} from "../model/live";
export function StatementImport(){
 const [raw,setRaw]=useState(""),[preview,setPreview]=useState<Statement|null>(null),[notice,setNotice]=useState(""),[send,result]=transactionsApi.useImportStatementMutation(),lock=useRef(false);
 function prepare(){try{setPreview(parseStatement(raw));setNotice("");}catch(e){setPreview(null);setNotice(e instanceof Error?e.message:"Relevé invalide.");}}
 async function submit(){if(!preview||lock.current)return;lock.current=true;try{await send(preview).unwrap();setNotice("Relevé importé. Consultez le rapport ; aucune écriture n’est modifiée.");setPreview(null);setRaw("");}catch{setNotice("Import non confirmé. Vérifiez les rapports avant de réessayer.");}finally{lock.current=false;}}
 return <Card><h3>Importer un relevé normalisé JSON</h3><p>Vérifiez la provenance et l’exhaustivité du relevé. Maximum 500 lignes ; période clôturée de 31 jours, devise unique. Aucun montant en décimales.</p>
 <Textarea aria-label="Relevé JSON" placeholder={'{"provider":"flexpaie","currency":"USD","periodStart":"…","periodEnd":"…","complete":false,"sourceReference":"…","lines":[]}'} value={raw} maxLength={500000} disabled={result.isLoading||!!preview} onChange={e=>setRaw(e.target.value)}/>
 {!preview?<Button disabled={!raw.trim()||result.isLoading} onClick={prepare}>Contrôler le format</Button>:<><p>{preview.provider} · {preview.currency} · {preview.lines.length} ligne(s) · {preview.complete?"Complet":"Partiel"} · {preview.sourceReference}</p><Button disabled={result.isLoading} onClick={submit}>Confirmer l’import</Button>{" "}<Button variant="outline" disabled={result.isLoading} onClick={()=>setPreview(null)}>Modifier</Button></>}{notice&&<p role="status">{notice}</p>}</Card>;
}
