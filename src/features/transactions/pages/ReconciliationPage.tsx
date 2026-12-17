import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {NativeSelect} from "../../../shared/ui/native-select";
import {DataTable} from "../../../shared/ui/data-table";
import {Pagination} from "../../../shared/ui/pagination";
import {transactionsApi} from "../api/transactionsApi";
import {StatementImport} from "../components/StatementImport";
import {FindingReview} from "../components/FindingReview";
import {date,money} from "../model/live";
export function ReconciliationPage({can}:{can:(p:string)=>boolean}){
 const [page,setPage]=useState(1),[runId,setRunId]=useState(""),[linePage,setLinePage]=useState(1),[findingPage,setFindingPage]=useState(1),[review,setReview]=useState("");
 const runs=transactionsApi.useReconciliationRunsQuery(page),ctrl=transactionsApi.useReconciliationControlsQuery();
 const lines=transactionsApi.useReconciliationLinesQuery({id:runId,page:linePage},{skip:!runId});
 const findings=transactionsApi.useReconciliationFindingsQuery({page:findingPage,...(runId?{id:runId}:{}),...(review?{review}:{})});
 const selected=runs.currentData?.items.find(r=>r.id===runId);
 return <div className="live-finance"><Card><h3>Contrôles internes</h3>{ctrl.isError?<p role="alert">Contrôles indisponibles. <Button onClick={()=>ctrl.refetch()}>Réessayer</Button></p>:!ctrl.currentData?<p>Chargement…</p>:<><p>Au {date(ctrl.currentData.asOf)}</p>{ctrl.currentData.controls.map(c=><p key={c.code}>{c.code} : <b>{c.count}</b></p>)}</>}</Card>
 {can("reconciliation.import")&&<StatementImport/>}
 <Card><h3>Rapports de rapprochement</h3>{runs.isError?<p role="alert">Rapports indisponibles. <Button onClick={()=>runs.refetch()}>Réessayer</Button></p>:!runs.currentData?<p>Chargement…</p>:<><DataTable caption="Rapports" data={runs.currentData.items} empty="Aucun rapport." columns={[{header:"Source",accessorKey:"sourceReference"},{header:"PSP",accessorKey:"provider"},{header:"Devise",accessorKey:"currency"},{header:"Période",accessorFn:r=>date(r.periodStart)+" – "+date(r.periodEnd)},{header:"Exhaustivité",accessorFn:r=>r.complete?"Complet":"Partiel"},{header:"Actions",id:"actions",cell:({row})=><Button onClick={()=>{setRunId(row.original.id);setLinePage(1);setFindingPage(1);}}>Consulter</Button>}]}/><Pagination page={page} total={Math.ceil(runs.currentData.total/runs.currentData.limit)} onChange={n=>{setPage(n);setRunId("");setFindingPage(1);}}/></>}</Card>
 {runId&&selected&&<Card><h3>Relevé {selected.sourceReference}</h3><Button variant="outline" onClick={()=>{setRunId("");setFindingPage(1);}}>Tous les rapports</Button><details><summary>Synthèse serveur</summary><pre>{JSON.stringify(selected.summary,null,2)}</pre></details>
 {lines.isError?<p role="alert">Lignes indisponibles. <Button onClick={()=>lines.refetch()}>Réessayer</Button></p>:!lines.currentData?<p>Chargement…</p>:<><DataTable caption="Lignes PSP" data={lines.currentData.items} empty="Aucune ligne." columns={[{header:"Sens",accessorKey:"direction"},{header:"Référence",accessorKey:"providerReference"},{header:"Montant",accessorFn:l=>money(l.amount,selected.currency)},{header:"Date",accessorFn:l=>date(l.occurredAt)}]}/><Pagination page={linePage} total={Math.ceil(lines.currentData.total/lines.currentData.limit)} onChange={setLinePage}/></>}</Card>}
 <Card><h3>Anomalies {runId?"du rapport":"de tous les rapports"}</h3><p>Examiné ne signifie pas corrigé. Le rapprochement ne déclenche aucune correction comptable.</p><NativeSelect aria-label="État de revue" value={review} onChange={e=>{setReview(e.target.value);setFindingPage(1);}}><option value="">Toutes</option><option value="OPEN">À examiner</option><option value="REVIEWED">Examinées</option></NativeSelect>
 {findings.isError?<p role="alert">Anomalies indisponibles. <Button onClick={()=>findings.refetch()}>Réessayer</Button></p>:!findings.currentData?<p>Chargement…</p>:<>{!findings.currentData.items.length&&<p>Aucune anomalie.</p>}{findings.currentData.items.map(f=><FindingReview key={f.id} finding={f} canReview={can("reconciliation.review")}/>)}<Pagination page={findingPage} total={Math.ceil(findings.currentData.total/findings.currentData.limit)} onChange={setFindingPage}/></>}</Card></div>;
}
