import {Button} from "../../shared/ui/button";
import {TransactionsPage} from "./pages/TransactionsPage";
import {MovementDetailsPage} from "./pages/MovementDetailsPage";
import {ReconciliationPage} from "./pages/ReconciliationPage";
import {LedgerPage} from "./pages/LedgerPage";
import {WithdrawalRulesPage} from "./pages/WithdrawalRulesPage";
import {uuid} from "./model/live";
import "../../shared/ui/finance.css";
import "./transactions.css";
export function Transactions({hash,can,actorId}:{hash:string;can:(p:string)=>boolean;actorId:string}){
 const tabs=[["paiements","Encaissements","payments.read"],["decaissements","Décaissements","disbursements.read"],["rapprochements","Rapprochements PSP","reconciliation.read"],["comptabilite","Comptabilité","ledger.read"],["regles","Règles de retrait","disbursements.read"]].filter(t=>can(t[2]));
 const [,,path,id]=hash.split("/"),tab=path||tabs[0]?.[0];
 return <div className="ds tx"><div className="ds-head"><div><h1>Transactions financières</h1><small>Encaissements, décaissements et contrôle comptable</small></div></div><div className="ds-body"><div className="ds-chips">{tabs.map(([key,label])=><Button asChild key={key}><a aria-current={tab===key?"page":undefined} href={"#/transactions/"+key}>{label}</a></Button>)}</div>
 {!tabs.some(t=>t[0]===tab)?<p>Accès refusé ou mouvement historique indisponible.</p>:tab==="rapprochements"?<ReconciliationPage can={can}/>:tab==="comptabilite"?<LedgerPage key={id??"list"} id={id&&uuid(id)?id:undefined}/>:tab==="regles"?<WithdrawalRulesPage/>:id&&uuid(id)?<MovementDetailsPage key={id} id={id} scope={tab==="paiements"?"payments":"disbursements"} actorId={actorId} can={can}/>:<TransactionsPage key={tab} scope={tab==="paiements"?"payments":"disbursements"}/>}</div></div>;
}
