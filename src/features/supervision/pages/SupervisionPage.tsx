import {useEffect,useState} from "react";
import {fleetApi} from "../api/fleetApi";
import {fresh} from "../model/fleet";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {StatusBadge} from "../../../shared/ui/status-badge";
import {FleetMap} from "../components/FleetMap";
import "../supervision.css";
export function SupervisionPage(){
 const [after,setAfter]=useState<string|undefined>(),[search,setSearch]=useState(""),[zone,setZone]=useState(""),[now,setNow]=useState(Date.now());
 const q=fleetApi.useFleetQuery(after,{pollingInterval:10000,refetchOnMountOrArgChange:true});
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);
 const data=q.isError?undefined:q.currentData;
 const items=data?.items??[];
 const filtered=items.filter(m=>(!zone||m.zoneCode===zone)&&[m.reference,m.riderId,m.status].some(v=>v.toLowerCase().includes(search.toLowerCase())));
 const live=items.filter(m=>fresh(m,now)).length;
 return <section className="fleet-page"><h1>Supervision des livraisons</h1><p>Actualisation automatique toutes les 10 secondes. Positions GPS valides uniquement.</p>
 {q.isError?<p role="alert">Supervision indisponible. Les anciennes positions sont masquées.</p>:null}
 <div className="fleet-metrics"><Card>Courses sur cette page<strong>{items.length}</strong></Card><Card>GPS en direct<strong>{live}</strong></Card><Card>Sans signal récent<strong>{items.length-live}</strong></Card></div>
 <Card><div className="fleet-filters"><label>Recherche<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Référence, Rider, statut"/></label><label>Zone<select value={zone} onChange={e=>setZone(e.target.value)}><option value="">Toutes</option>{[...new Set(items.map(m=>m.zoneCode))].sort().map(z=><option key={z}>{z}</option>)}</select></label><Button onClick={()=>void q.refetch()} disabled={q.isFetching}>Actualiser</Button></div>
 <p role="status">{q.isFetching?"Actualisation…":data?"Dernière réponse : "+new Date(data.asOf).toLocaleTimeString("fr-CD"):"En attente de données"}</p>
 <FleetMap items={filtered.filter(m=>fresh(m,now))}/>
 <div className="fleet-list">{filtered.map(m=><div key={m.id}><a href={"#/missions/"+m.id}>{m.reference}</a><span>{m.zoneCode} · {m.status}</span><StatusBadge label={fresh(m,now)?"GPS actif":"GPS indisponible"} tone={fresh(m,now)?"success":"warning"}/></div>)}</div>
 {!filtered.length&&<p>Aucune course à afficher.</p>}
 <div className="fleet-filters"><Button variant="outline" disabled={!after} onClick={()=>{setAfter(undefined);setZone("");}}>Première page</Button><Button disabled={!data?.nextAfter} onClick={()=>{setAfter(data?.nextAfter??undefined);setZone("");}}>Page suivante</Button></div></Card></section>;
}
