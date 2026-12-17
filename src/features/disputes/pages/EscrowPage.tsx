import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {NativeSelect} from "../../../shared/ui/native-select";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {disputesApi} from "../api/disputesApi";
import {EscrowFacts} from "../components/EscrowFacts";
import {RecoveryForm} from "../components/RecoveryForm";
import {money,held,states,date} from "../model/live";
export function EscrowPage({can}:{can:(p:string)=>boolean}){
 const [page,setPage]=useState(1),[state,setState]=useState(""),[currency,setCurrency]=useState(""),[selected,setSelected]=useState("");
 const q=disputesApi.useEscrowRegisterQuery({page,...(state?{state}:{}),...(currency?{currency}:{})}),d=q.currentData,t=d?held(d.items):null;
 return <div className="live-dispute-stack"><h2>Registre des allocations</h2><Card className="ds-filters">
 <NativeSelect aria-label="État du séquestre" value={state} onChange={e=>{setState(e.target.value);setPage(1);setSelected("");}}><option value="">Tous états</option>{["HELD","DISPUTED","RELEASED"].map(s=><option key={s} value={s}>{states[s]}</option>)}</NativeSelect>
 <NativeSelect aria-label="Devise" value={currency} onChange={e=>{setCurrency(e.target.value);setPage(1);setSelected("");}}><option value="">Toutes devises</option><option>USD</option><option>CDF</option></NativeSelect></Card>
 {q.isError?<p role="alert">Registre indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<>
 <Card><h3>Montants non libérés de la page</h3><p>Marchandises + livraison, par devise. Ce sous-total n’est pas le solde global.</p>{t&&<p>{money(t.USD.toString(),"USD")} · {money(t.CDF.toString(),"CDF")}</p>}</Card>
 <Card><DataTable caption="Allocations" data={d.items} empty="Aucune allocation." columns={[{header:"Commande (UUID)",accessorKey:"orderId"},{header:"État",accessorFn:e=>states[e.state]},{header:"Brut",accessorFn:e=>money(e.gross,e.currency)},{header:"Livraison",accessorFn:e=>money(e.deliveryFee,e.currency)},{header:"Net Farmer",accessorFn:e=>money(e.net,e.currency)},{header:"Allocation",accessorFn:e=>date(e.allocatedAt)},{header:"Actions",id:"actions",cell:({row})=><Button onClick={()=>setSelected(row.original.orderId)}>Détail</Button>}]}/><div className="ds-row">{d.total} allocation(s)<Pagination page={page} total={Math.ceil(d.total/d.limit)} onChange={n=>{setPage(n);setSelected("");}}/></div></Card></>}
 {selected&&<><Button variant="outline" onClick={()=>setSelected("")}>Fermer le détail</Button><EscrowFacts orderId={selected} can={can}/></>}{can("escrow.recover")&&<RecoveryForm/>}</div>;
}
