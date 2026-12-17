import {useEffect,useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {NativeSelect} from "../../../shared/ui/native-select";
import {DataTable} from "../../../shared/ui/data-table";
import {StatusBadge} from "../../../shared/ui/status-badge";
import {Pagination} from "../../../shared/ui/pagination";
import {alertsApi} from "../api/alertsApi";
import {LiveAlertDetail} from "../components/LiveAlertDetail";
import {allowedSources,date,isMissionSource,sources,statuses,totals,type Source,type Status} from "../model/live";
export function AlertsPage({can,closedOnly=false}:{can:(p:string)=>boolean;closedOnly?:boolean}){
 const [page,setPage]=useState(1),[status,setStatus]=useState<Status|"ACTIVE">("ACTIVE"),[source,setSource]=useState<Source|"">(""),[priority,setPriority]=useState<1|2|undefined>(),[selected,setSelected]=useState("");
 const allowed=allowedSources(can);
 const summary=alertsApi.useAlertSummaryQuery(undefined,{pollingInterval:30000});
 const q=alertsApi.useAlertRegisterQuery({page,status:closedOnly?"CLOSED":status,...(source&&allowed.includes(source)?{source}:{}),...(priority?{priority}:{})},{pollingInterval:30000}),d=q.isError?undefined:q.currentData;
 const item=d?.items.find(a=>a.id===selected&&allowed.includes(a.source)),m=!summary.isError&&summary.currentData?totals(summary.currentData):null;
 const pages=d?Math.ceil(d.total/d.limit):0;
 useEffect(()=>{if(d&&page>Math.max(1,pages))setPage(Math.max(1,pages));},[d,page,pages]);
 function reset(){setPage(1);setSelected("");}
 return <div className="live-alerts">
 {!closedOnly&&<Card><h3>Synthèse des alertes actives</h3>{summary.isError?<p role="alert">Synthèse indisponible. <Button onClick={()=>summary.refetch()}>Réessayer</Button></p>:!m?<p>Chargement…</p>:<><div className="ds-metrics">{[["Actives",m.active],["Critiques",m.critical],["À prendre en charge",m.open],["Prises en charge",m.acknowledged]].map(([label,n])=><Card key={label}><h3>{label}</h3><strong>{n}</strong></Card>)}</div><p>Sources visibles : {allowed.map(s=>sources[s].label).join(", ")}. Actualisation toutes les 30 secondes.</p></>}</Card>}
 <div className="ds-note warning">La prise en charge d’une alerte ne libère pas les fonds et ne clôture pas le dossier métier. La clôture provient du traitement de la source.</div>
 <Card className="ds-filters"><NativeSelect aria-label="Source" value={source} onChange={e=>{setSource(e.target.value as Source|"");reset();}}><option value="">Toutes les sources autorisées</option>{allowed.map(s=><option key={s} value={s}>{sources[s].label}</option>)}</NativeSelect>
 {!closedOnly&&<NativeSelect aria-label="État" value={status} onChange={e=>{setStatus(e.target.value as Status|"ACTIVE");reset();}}><option value="ACTIVE">Actives</option><option value="OPEN">À prendre en charge</option><option value="ACKNOWLEDGED">Prises en charge</option><option value="CLOSED">Clôturées</option></NativeSelect>}
 <NativeSelect aria-label="Priorité" value={priority??""} onChange={e=>{setPriority(e.target.value?Number(e.target.value) as 1|2:undefined);reset();}}><option value="">Toutes priorités</option><option value="1">Critique</option><option value="2">Normale</option></NativeSelect><Button disabled={q.isFetching} onClick={()=>{q.refetch();summary.refetch();}}>Actualiser</Button></Card>
 <Card><h3>{closedOnly?"Historique des clôtures":"Registre des alertes"}</h3>{q.isError?<p role="alert">Registre indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<><DataTable caption="Alertes" data={d.items} empty="Aucune alerte dans ce périmètre." columns={[
 {header:"Source",accessorFn:a=>sources[a.source].label},{header:"Dossier",accessorFn:a=>isMissionSource(a.source)?a.missionId??a.sourceId:a.sourceId},{header:"Priorité",cell:({row})=><StatusBadge label={row.original.priority===1?"Critique":"Normale"} tone={row.original.priority===1?"danger":"neutral"}/>},{header:"État",accessorKey:"status",cell:({row})=><StatusBadge label={statuses[row.original.status]} tone={row.original.status==="OPEN"?"warning":row.original.status==="CLOSED"?"success":"info"}/>},{header:"Ouverture",accessorFn:a=>date(a.createdAt)},{header:"Actions",id:"actions",cell:({row})=><Button onClick={()=>setSelected(row.original.id)}>Consulter</Button>}
 ]}/><div className="ds-row">{d.total} alerte(s)<Pagination page={page} total={pages} onChange={n=>{setPage(n);setSelected("");}}/></div></>}</Card>
 {selected&&!item&&d&&<p role="status">L’alerte a quitté ce registre. Consultez les alertes clôturées ou changez le filtre.</p>}
 {item&&<LiveAlertDetail key={item.id} alert={item} can={can} close={()=>setSelected("")}/>}</div>;
}
