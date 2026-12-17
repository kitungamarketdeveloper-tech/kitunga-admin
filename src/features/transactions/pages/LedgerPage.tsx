import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {NativeSelect} from "../../../shared/ui/native-select";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {transactionsApi} from "../api/transactionsApi";
import {money,date} from "../model/live";
export function LedgerPage({id}:{id?:string}){
 const [page,setPage]=useState(1),[journalPage,setJournalPage]=useState(1),[currency,setCurrency]=useState("");
 const filter=currency?{currency}:{};
 const a=transactionsApi.useLedgerAccountsQuery({page,...filter},{skip:!!id}),j=transactionsApi.useLedgerJournalsQuery({page:journalPage,...filter},{skip:!!id}),t=transactionsApi.useTrialBalanceQuery(undefined,{skip:!!id}),d=transactionsApi.useLedgerJournalQuery(id??"",{skip:!id});
 if(id)return <Card><h3>Écriture comptable</h3>{d.isError?<p role="alert">Écriture indisponible. <Button onClick={()=>d.refetch()}>Réessayer</Button></p>:!d.currentData?<p>Chargement…</p>:<><p>{d.currentData.reference} · {d.currentData.sourceType} · {date(d.currentData.postedAt)}</p><DataTable caption="Écriture" data={d.currentData.entries} empty="Aucune ligne." columns={[{header:"Compte",accessorFn:e=>e.account.kind},{header:"Périmètre",accessorFn:e=>e.account.scopeKey},{header:"Sens",accessorKey:"side"},{header:"Montant",accessorFn:e=>money(e.amount,d.currentData!.currency)}]}/></>}</Card>;
 return <div className="live-finance"><Card><h3>Balance comptable</h3><p>Une balance équilibrée ne démontre pas la solvabilité auprès du PSP.</p>{t.isError?<p role="alert">Balance indisponible. <Button onClick={()=>t.refetch()}>Réessayer</Button></p>:!t.currentData?<p>Chargement…</p>:t.currentData.currencies.map(c=><p key={c.currency}><b>{c.currency} · {c.balanced?"Équilibrée":"Écart"}</b> · Débit {money(c.debitTotal,c.currency)} · Crédit {money(c.creditTotal,c.currency)} · Écart {money(c.difference,c.currency)}</p>)}</Card>
 <NativeSelect aria-label="Devise comptable" value={currency} onChange={e=>{setCurrency(e.target.value);setPage(1);setJournalPage(1);}}><option value="">Toutes devises</option><option>USD</option><option>CDF</option></NativeSelect>
 <Card><h3>Comptes</h3>{a.isError?<p role="alert">Comptes indisponibles. <Button onClick={()=>a.refetch()}>Réessayer</Button></p>:!a.currentData?<p>Chargement…</p>:<><DataTable caption="Comptes" data={a.currentData.items} empty="Aucun compte." columns={[{header:"Compte",accessorKey:"kind"},{header:"Périmètre",accessorKey:"scopeKey"},{header:"Solde",accessorFn:x=>money(x.balance,x.currency)}]}/><Pagination page={page} total={Math.ceil(a.currentData.total/a.currentData.limit)} onChange={setPage}/></>}</Card>
 <Card><h3>Journaux comptables</h3>{j.isError?<p role="alert">Journaux indisponibles. <Button onClick={()=>j.refetch()}>Réessayer</Button></p>:!j.currentData?<p>Chargement…</p>:<><DataTable caption="Journaux" data={j.currentData.items} empty="Aucun journal." columns={[{header:"Référence",accessorKey:"reference"},{header:"Source",accessorKey:"sourceType"},{header:"Devise",accessorKey:"currency"},{header:"Date",accessorFn:x=>date(x.postedAt)},{header:"Actions",id:"actions",cell:({row})=><Button asChild><a href={"#/transactions/comptabilite/"+row.original.id}>Voir</a></Button>}]}/><Pagination page={journalPage} total={Math.ceil(j.currentData.total/j.currentData.limit)} onChange={setJournalPage}/></>}</Card></div>;
}
