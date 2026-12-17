import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {riderPayApi} from "../api/riderPayApi";
import {money,date,type Settlement} from "../model/live";
export function SettlementsPage({can}:{can:(p:string)=>boolean}){
 const [page,setPage]=useState(1),[selected,setSelected]=useState<Settlement|null>(null),q=riderPayApi.useSettlementsQuery(page),d=q.currentData;
 return <div className="live-rider"><Card><h3>Registre des règlements externes</h3><p>Règlements enregistrés, sans preuve bancaire automatisée ni transfert déclenché par le backoffice.</p>{q.isError?<p role="alert">Registre indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<>
 <DataTable caption="Règlements" data={d.items} empty="Aucun règlement." columns={[{header:"Référence",accessorKey:"reference"},{header:"Rider",accessorKey:"riderId"},{header:"Montant",accessorFn:r=>money(r.amount,r.currency)},{header:"Mode",accessorFn:r=>r.method==="BANK"?"Banque":"Espèces"},{header:"Payé le",accessorFn:r=>date(r.paidAt)},{header:"Actions",id:"actions",cell:({row})=><Button onClick={()=>setSelected(row.original)}>Consulter</Button>}]}/><Pagination page={page} total={Math.ceil(d.total/d.limit)} onChange={n=>{setPage(n);setSelected(null);}}/></>}</Card>
 {selected&&<Card><h3>Règlement {selected.reference}</h3><p>{money(selected.amount,selected.currency)} · {date(selected.paidAt)}</p><p>Justificatif : {selected.proofReference}</p><p>Enregistré par : {selected.recordedBy}</p><p>{selected.lines.length} mission(s)</p>{selected.lines.map(l=><p key={l.missionId}>{can("missions.read")?<a href={"#/missions/"+l.missionId}>{l.missionId}</a>:l.missionId}</p>)}{can("ledger.read")&&<p><a href={"#/transactions/comptabilite/"+selected.journalId}>Écriture de règlement</a></p>}<Button onClick={()=>setSelected(null)}>Fermer</Button></Card>}</div>;
}
