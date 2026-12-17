import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {Input} from "../../../shared/ui/input";
import {NativeSelect} from "../../../shared/ui/native-select";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {riderPayApi} from "../api/riderPayApi";
import {uuid,money,type Currency} from "../model/live";
export function BalancesPage({canUsers}:{canUsers:boolean}){
 const [page,setPage]=useState(1),[currency,setCurrency]=useState<Currency|"">(""),[input,setInput]=useState(""),[ownerId,setOwner]=useState("");
 const q=riderPayApi.useRiderBalancesQuery({page,...(currency?{currency}:{}),...(ownerId?{ownerId}:{})}),d=q.currentData;
 return <Card><h3>Soldes comptables Rider</h3><p>Compte RIDER_PAYABLE, par Rider et devise. Le solde est issu du ledger, pas d’une somme partielle du registre.</p>
 <Input value={input} placeholder="UUID Rider" aria-label="Identifiant Rider" onChange={e=>setInput(e.target.value)}/><Button disabled={!!input.trim()&&!uuid(input.trim())} onClick={()=>{setOwner(input.trim());setPage(1);}}>Rechercher</Button>{" "}
 <NativeSelect aria-label="Devise" value={currency} onChange={e=>{setCurrency(e.target.value as Currency|"");setPage(1);}}><option value="">Toutes devises</option><option>USD</option><option>CDF</option></NativeSelect>
 {q.isError?<p role="alert">Soldes indisponibles. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<><DataTable caption="Soldes Rider" data={d.items} empty="Aucun compte Rider." columns={[{header:"Rider",cell:({row})=>canUsers?<a href={"#/utilisateurs/"+row.original.ownerId}>{row.original.ownerId}</a>:row.original.ownerId},{header:"Devise",accessorKey:"currency"},{header:"Dû",accessorFn:a=>money(a.balance,a.currency)},{header:"Débit cumulé",accessorFn:a=>money(a.debitTotal,a.currency)},{header:"Crédit cumulé",accessorFn:a=>money(a.creditTotal,a.currency)}]}/><Pagination page={page} total={Math.ceil(d.total/d.limit)} onChange={setPage}/></>}</Card>;
}
