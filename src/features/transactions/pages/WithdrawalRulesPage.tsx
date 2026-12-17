import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {DataTable} from "../../../shared/ui/data-table";
import {transactionsApi} from "../api/transactionsApi";
import {money,date} from "../model/live";
export function WithdrawalRulesPage(){
 const q=transactionsApi.useWithdrawalRulesQuery();
 return <Card><h3>Règles de retrait Farmer</h3><p>Versions des frais et limites, en consultation. Plafond journalier calculé selon le jour UTC.</p>{q.isError?<p role="alert">Règles indisponibles. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!q.currentData?<p>Chargement…</p>:<DataTable caption="Règles de retrait" data={q.currentData} empty="Aucune règle." columns={[{header:"Devise",accessorKey:"currency"},{header:"Frais fixes",accessorFn:r=>money(r.fixedFee,r.currency)},{header:"Minimum",accessorFn:r=>money(r.minimum,r.currency)},{header:"Maximum",accessorFn:r=>money(r.maximum,r.currency)},{header:"Plafond journalier",accessorFn:r=>money(r.dailyLimit,r.currency)},{header:"Version",accessorFn:r=>r.current?"Courante":"Archivée"},{header:"Date",accessorFn:r=>date(r.createdAt)}]}/>}</Card>;
}
