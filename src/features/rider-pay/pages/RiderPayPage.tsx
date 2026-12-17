import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {Input} from "../../../shared/ui/input";
import {NativeSelect} from "../../../shared/ui/native-select";
import {DataTable} from "../../../shared/ui/data-table";
import {StatusBadge} from "../../../shared/ui/status-badge";
import {Pagination} from "../../../shared/ui/pagination";
import {riderPayApi} from "../api/riderPayApi";
import {AccrualForm} from "../components/AccrualForm";
import {SettlementForm} from "../components/SettlementForm";
import {date,money,eligibleSelection,type Earning} from "../model/live";
export function RiderPayPage({can,initial,unpaidOnly=false}:{can:(p:string)=>boolean;initial?:string;unpaidOnly?:boolean}){
 const [page,setPage]=useState(1),[status,setStatus]=useState(""),[search,setSearch]=useState(""),[ids,setIds]=useState<string[]>([]),[settlement,setSettlement]=useState<Earning[]|null>(null),[notice,setNotice]=useState("");
 const q=riderPayApi.useEarningsQuery(page),d=q.currentData,canSettle=can("rider.pay.manage")&&can("rider.pay.settle");
 const visible=(d?.items??[]).filter(r=>(!unpaidOnly||r.status==="UNPAID")&&(!status||r.status===status)&&(!search.trim()||[r.riderId,r.missionId].some(s=>s.toLowerCase().includes(search.trim().toLowerCase()))));
 const selected=visible.filter(r=>ids.includes(r.missionId));
 const choose=(r:Earning)=>{if(ids.includes(r.missionId))setIds(ids.filter(id=>id!==r.missionId));else if(eligibleSelection([...selected,r]))setIds([...ids,r.missionId]);};
 return <div className="live-rider"><Card><h3>{unpaidOnly?"Droits à payer":"Gains acquis"}</h3><p>Gains reconnus comptablement, distincts des règlements. Filtres sur la page chargée (100 gains maximum).</p>
 <Input type="search" aria-label="Rechercher un gain" placeholder="UUID Rider ou mission" value={search} onChange={e=>{setSearch(e.target.value);setIds([]);}}/>
 {!unpaidOnly&&<NativeSelect aria-label="État du gain" value={status} onChange={e=>{setStatus(e.target.value);setIds([]);}}><option value="">Tous états</option><option value="UNPAID">À payer</option><option value="PAID">Réglés</option></NativeSelect>}
 {q.isError?<p role="alert">Gains indisponibles. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<>
 <DataTable caption="Gains Rider" data={visible} empty="Aucun gain correspondant sur cette page." columns={[
 {header:"Mission",cell:({row})=>can("missions.read")?<a href={"#/missions/"+row.original.missionId}>{row.original.missionId}</a>:row.original.missionId},
 {header:"Rider",accessorKey:"riderId"},{header:"Montant",accessorFn:r=>money(r.amount,r.currency)},{header:"Acquis le",accessorFn:r=>date(r.earnedAt)},{header:"État",accessorKey:"status",cell:({row})=><StatusBadge label={row.original.status==="PAID"?"Réglé":"À payer"} tone={row.original.status==="PAID"?"success":"warning"}/>},
 {header:"Écriture",cell:({row})=>can("ledger.read")?<a href={"#/transactions/comptabilite/"+row.original.journalId}>Voir</a>:"—"},
 {header:"Sélection",id:"selection",cell:({row})=>canSettle&&row.original.status==="UNPAID"?<input type="checkbox" aria-label={"Sélectionner "+row.original.missionId} checked={ids.includes(row.original.missionId)} disabled={!ids.includes(row.original.missionId)&&!eligibleSelection([...selected,row.original])} onChange={()=>choose(row.original)}/>:null}
 ]}/><div className="ds-row">{d.total} gain(s) au registre<Pagination page={page} total={Math.ceil(d.total/d.limit)} onChange={n=>{setPage(n);setIds([]);}}/></div>
 {canSettle&&<><p>Règlement groupé : même Rider, même devise, gains non réglés. Sélection limitée à la page affichée.</p><Button disabled={!eligibleSelection(selected)||q.isFetching} onClick={()=>setSettlement(selected)}>Enregistrer le règlement ({selected.length})</Button></>}
 </>}{notice&&<p role="status">{notice}</p>}</Card>
 {can("rider.pay.manage")&&!unpaidOnly&&<AccrualForm key={initial??"new"} initial={initial} readMission={can("missions.read")}/>}
 {settlement&&canSettle&&<SettlementForm rows={settlement} close={()=>setSettlement(null)} done={()=>{setIds([]);setNotice("Règlement enregistré. Consultez le journal des règlements.");}}/>}</div>;
}
