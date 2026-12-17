import {Button} from "../../shared/ui/button";
import {RiderPayPage} from "./pages/RiderPayPage";
import {PayPolicyPage} from "./pages/PayPolicyPage";
import {SettlementsPage} from "./pages/SettlementsPage";
import {BalancesPage} from "./pages/BalancesPage";
import {uuid} from "./model/live";
import "../../shared/ui/finance.css";
import "./rider-pay.css";
export function RiderPay({hash,can}:{hash:string;can:(p:string)=>boolean;actor:string}){
 const [path,query=""]=hash.split("?"),tab=path.split("/")[2]??"",initial=new URLSearchParams(query).get("mission")??"";
 const tabs=[["","Gains acquis"],["droits","Droits à payer"],["politique","Barèmes"],["reglements","Règlements"],...(can("ledger.read")?[["soldes","Soldes individuels"]]:[])];
 return <div className="ds rp"><div className="ds-head"><div><h1>Rémunérations Rider</h1><small>Forfaits, gains acquis et règlements externes</small></div></div><div className="ds-body"><div className="ds-chips">{tabs.map(([k,label])=><Button asChild key={k}><a aria-current={tab===k?"page":undefined} href={"#/remunerations"+(k?"/"+k:"")}>{label}</a></Button>)}</div>
 {!can("rider.pay.read")?<p>Accès refusé.</p>:tab==="politique"?<PayPolicyPage manage={can("rider.pay.manage")}/>:tab==="reglements"?<SettlementsPage can={can}/>:tab==="soldes"?can("ledger.read")?<BalancesPage canUsers={can("users.read")}/>:<p>Accès refusé.</p>:tab===""||tab==="droits"?<RiderPayPage key={tab+initial} can={can} initial={uuid(initial)?initial:undefined} unpaidOnly={tab==="droits"}/>:<p>Cette ancienne référence n’est plus prise en charge. Ouvrez le registre des gains.</p>}</div></div>;
}
