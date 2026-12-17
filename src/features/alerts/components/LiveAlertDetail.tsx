import {useRef,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {alertsApi} from "../api/alertsApi";
import {date,canAcknowledge,mayReadSource,isGpsSource,isDelaySource,isMissionSource,sources,statuses,sourceLink,type Alert} from "../model/live";
export function LiveAlertDetail({alert,can,close}:{alert:Alert;can:(p:string)=>boolean;close:()=>void}){
 const [confirm,setConfirm]=useState(false),[notice,setNotice]=useState("");
 const [ack,result]=alertsApi.useAcknowledgeAlertMutation(),lock=useRef(false),allowed=canAcknowledge(alert,can);
 async function submit(){if(lock.current||!allowed||!confirm)return;lock.current=true;try{await ack(alert.id).unwrap();setNotice("Prise en charge enregistrée.");setConfirm(false);}catch{setNotice("Prise en charge non confirmée : l’alerte a pu être traitée par un autre agent. Actualisez le registre.");setConfirm(false);}finally{lock.current=false;}}
 return <Card><div className="ds-row"><h3>{sources[alert.source].label} · {statuses[alert.status]}</h3><Button variant="outline" onClick={close}>Fermer le détail</Button></div>
 <dl><dt>Identifiant de l’alerte</dt><dd>{alert.id}</dd><dt>{isGpsSource(alert.source)?'Identifiant de l’épisode GPS':isDelaySource(alert.source)?'Événement de départ':'Identifiant du dossier source'}</dt><dd>{alert.sourceId}</dd>{isMissionSource(alert.source)&&<><dt>Mission</dt><dd>{alert.missionId??'—'}</dd></>}{isDelaySource(alert.source)&&<><dt>Échéance opérationnelle</dt><dd>{date(alert.deadlineAt??null)}</dd></>}<dt>Priorité</dt><dd>{alert.priority===1?"Critique":"Normale"}</dd><dt>Ouverture</dt><dd>{date(alert.createdAt)}</dd><dt>Agent de prise en charge</dt><dd>{alert.acknowledgedBy??"—"}</dd><dt>Prise en charge</dt><dd>{date(alert.acknowledgedAt)}</dd><dt>Clôture</dt><dd>{date(alert.closedAt)}</dd></dl>
 <div className="ds-note">Condition de clôture : {sources[alert.source].closure}</div>
 {mayReadSource(alert.source,can)&&<Button asChild><a href={sourceLink(alert)}>{isMissionSource(alert.source)?"Consulter la mission":alert.source==="DISPUTE"?"Ouvrir le dossier":"Ouvrir le registre source"}</a></Button>}
 {isGpsSource(alert.source)&&<p>Signal opérationnel à vérifier, et non preuve de faute du Rider. Aucune sanction automatique.</p>}
 {alert.source==="GPS_STATIONARY"&&<p>Immobilité possible pendant une étape de déplacement, selon les relevés GPS disponibles. Vérifiez les conditions de circulation et les éventuelles attentes légitimes.</p>}
 {isDelaySource(alert.source)&&<p>Objectif interne configuré, distinct d’une estimation Google ou d’un engagement contractuel. Aucune sanction automatique.</p>}
 {alert.source!=="DISPUTE"&&!isMissionSource(alert.source)&&<p>Repérez l’incident ou l’écart dans le registre avec son identifiant ci-dessus.</p>}
 {allowed&&(!confirm?<Button disabled={result.isLoading} onClick={()=>setConfirm(true)}>Prendre en charge</Button>:<><p>Confirmer la prise en charge de cette alerte ? Elle ne réserve pas le dossier source et ne valide aucun mouvement financier.</p><Button disabled={result.isLoading} onClick={submit}>Confirmer</Button>{" "}<Button variant="outline" disabled={result.isLoading} onClick={()=>setConfirm(false)}>Annuler</Button></>)}
 {notice&&<p role="status">{notice}</p>}</Card>;
}
