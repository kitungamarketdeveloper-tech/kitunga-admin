import {useState} from "react";
import {Button} from "../../../shared/ui/button";
import {Card} from "../../../shared/ui/card";
import {NativeSelect} from "../../../shared/ui/native-select";
import {DataTable} from "../../../shared/ui/data-table";
import {StatusBadge,type StatusTone} from "../../../shared/ui/status-badge";
import {Pagination} from "../../../shared/ui/pagination";
import {transactionsApi} from "../api/transactionsApi";
import {money,date,labels,paymentStates,disbursementStates} from "../model/live";
const tone=(s:string):StatusTone=>["CAPTURED","SUCCEEDED"].includes(s)?"success":["FAILED","CAPTURED_REVIEW","UNKNOWN"].includes(s)?"danger":["INITIATING","PENDING","RESERVED"].includes(s)?"warning":"neutral";
export function TransactionsPage({scope}:{scope:"payments"|"disbursements"}){
 const [page,setPage]=useState(1),[state,setState]=useState(""),[currency,setCurrency]=useState(""),[kind,setKind]=useState("");
 const filter={page,...(state?{state}:{}),...(currency?{currency}:{})};
 const pay=transactionsApi.usePaymentsQuery(filter,{skip:scope!=="payments"}),out=transactionsApi.useDisbursementsQuery({...filter,...(kind?{kind}:{})},{skip:scope!=="disbursements"});
 const q=scope==="payments"?pay:out,d=q.currentData;
 return <div className="live-finance"><h2>{scope==="payments"?"Encaissements Mobile Money":"Retraits Farmer et remboursements"}</h2>
 <Card className="ds-filters"><NativeSelect aria-label="Devise" value={currency} onChange={e=>{setCurrency(e.target.value);setPage(1);}}><option value="">Toutes devises</option><option>USD</option><option>CDF</option></NativeSelect>
 <NativeSelect aria-label="Statut" value={state} onChange={e=>{setState(e.target.value);setPage(1);}}><option value="">Tous statuts</option>{(scope==="payments"?paymentStates:disbursementStates).map(s=><option key={s} value={s}>{labels[s]}</option>)}</NativeSelect>
 {scope==="disbursements"&&<NativeSelect aria-label="Type" value={kind} onChange={e=>{setKind(e.target.value);setPage(1);}}><option value="">Tous types</option><option value="WITHDRAWAL">Retraits</option><option value="REFUND">Remboursements</option></NativeSelect>}</Card>
 <Card>{q.isError?<p role="alert">Registre indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<>
 {scope==="payments"&&pay.currentData?<DataTable caption="Paiements" data={pay.currentData.items} empty="Aucun paiement." columns={[{header:"Identifiant",accessorKey:"id"},{header:"Opérateur",accessorKey:"operatorCode"},{header:"Montant",accessorFn:p=>money(p.amount,p.currency)},{header:"État",accessorKey:"state",cell:({row})=><StatusBadge label={labels[row.original.state]??row.original.state} tone={tone(row.original.state)}/>},{header:"Date",accessorFn:p=>date(p.createdAt)},{header:"Actions",id:"actions",cell:({row})=><Button asChild><a href={"#/transactions/paiements/"+row.original.id}>Voir</a></Button>}]} />:
 scope==="disbursements"&&out.currentData?<DataTable caption="Décaissements" data={out.currentData.items} empty="Aucun décaissement." columns={[{header:"Identifiant",accessorKey:"id"},{header:"Type",accessorFn:p=>labels[p.kind]},{header:"Brut",accessorFn:p=>money(p.gross,p.currency)},{header:"Net",accessorFn:p=>money(p.net,p.currency)},{header:"État",accessorKey:"state",cell:({row})=><StatusBadge label={labels[row.original.state]??row.original.state} tone={tone(row.original.state)}/>},{header:"Date",accessorFn:p=>date(p.createdAt)},{header:"Actions",id:"actions",cell:({row})=><Button asChild><a href={"#/transactions/decaissements/"+row.original.id}>Voir</a></Button>}]} />:null}
 <div className="ds-row">{d.total} résultat(s)<Pagination page={page} total={Math.ceil(d.total/d.limit)} onChange={setPage}/></div></>}</Card>
 <p>Les devises sont distinctes. Un état inconnu ne justifie jamais une nouvelle émission.</p></div>;
}
