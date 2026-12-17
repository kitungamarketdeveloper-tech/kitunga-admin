import {Button} from "../../shared/ui/button";
import {DisputesPage} from "./pages/DisputesPage";
import {CasePage} from "./pages/CasePage";
import {EscrowPage} from "./pages/EscrowPage";
import {CaseJournalPage} from "./pages/CaseJournalPage";
import {uuid} from "./model/live";
import "../../shared/ui/finance.css";
import "./disputes.css";
export function Disputes({hash,can,actorId}:{hash:string;can:(p:string)=>boolean;actor:string;actorId:string}){
 const [path,query=""]=hash.split("?"),id=path.split("/")[2],initialOrder=new URLSearchParams(query).get("order")??undefined;
 const read=can("disputes.read"),escrow=can("escrow.read"),audit=can("audit.read");
 const title=id==="fonds"||(!id&&!read)?"Fonds en séquestre":id==="journal"?"Journal des litiges et du séquestre":id?"Examen d’un litige":"Litiges & protection des fonds";
 return <div className="ds"><div className="ds-head"><div><h1>{title}</h1><small>Instruction et contrôle des fonds</small></div></div><div className="ds-body"><div className="ds-chips">{read&&<Button asChild><a href="#/litiges">Litiges</a></Button>}{escrow&&<Button asChild><a href="#/litiges/fonds">Séquestre</a></Button>}{audit&&<Button asChild><a href="#/litiges/journal">Journal</a></Button>}</div>
 {id==="journal"?(audit?<CaseJournalPage/>:<p>Accès refusé.</p>):id==="fonds"||(!id&&!read)?(escrow?<EscrowPage can={can}/>:<p>Accès refusé.</p>):id?(read&&uuid(id)?<CasePage key={id} id={id} can={can} actorId={actorId}/>:<p>Dossier introuvable ou accès refusé.</p>):read?<DisputesPage key={initialOrder??"list"} can={can} initialOrder={initialOrder}/>:<p>Accès refusé.</p>}</div></div>;
}
