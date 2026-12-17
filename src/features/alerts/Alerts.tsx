import {Button} from "../../shared/ui/button";
import {AlertsPage} from "./pages/AlertsPage";
import {NetworksPage} from "./pages/NetworksPage";
import {AlertLogPage} from "./pages/AlertLogPage";
import {allowedSources} from "./model/live";
import "../../shared/ui/finance.css";
import "./alerts.css";
export function Alerts({hash,can}:{hash:string;can:(p:string)=>boolean;actor:string}){
 const tab=hash.split("?")[0].split("/")[2]??"",allowed=can("alerts.read")&&allowedSources(can).length>0;
 const tabs=[["","Alertes actives"],["historique","Historique"],["reseaux","Surveillance"],...(can("audit.read")?[["journal","Journal"]]:[])];
 return <div className="ds al"><div className="ds-head"><div><h1>Alertes & surveillance</h1><small>Incidents, suivi GPS, litiges et rapprochements</small></div></div><div className="ds-body">
 {!allowed?<p role="alert">Accès refusé : au moins une permission de lecture d’une source est nécessaire en plus de alerts.read.</p>:<><div className="ds-chips">{tabs.map(([key,label])=><Button asChild key={key}><a aria-current={tab===key?"page":undefined} href={"#/alertes"+(key?"/"+key:"")}>{label}</a></Button>)}</div>
 {tab==="reseaux"?<NetworksPage can={can}/>:tab==="journal"?can("audit.read")?<AlertLogPage/>:<p>Accès refusé.</p>:tab==="historique"?<AlertsPage key="closed" can={can} closedOnly/>:tab===""?<AlertsPage key="active" can={can}/>:<p>Ancienne référence indisponible. Consultez le registre des alertes.</p>}</>}
 </div></div>;
}
