import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {DataTable} from "../../../shared/ui/data-table";
import {riderPayApi} from "../api/riderPayApi";
import {RuleEditor} from "../components/RuleEditor";
import {money,date} from "../model/live";
export function PayPolicyPage({manage}:{manage:boolean}){
 const q=riderPayApi.useRulesQuery(),[open,setOpen]=useState(false);
 return <div className="live-rider"><Card><h3>Forfaits par devise</h3><p>Le montant applicable est celui en vigueur à l’affectation, dans la devise du séquestre. Aucun tarif par défaut.</p>
 {q.isError?<p role="alert">Barèmes indisponibles. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!q.currentData?<p>Chargement…</p>:<>{(["USD","CDF"] as const).map(c=>{const rule=q.currentData?.find(r=>r.currency===c&&r.current);return <p key={c}><b>{c}</b> : {rule?money(rule.amount,c):"Non configuré"}</p>;})}
 {manage&&<Button onClick={()=>setOpen(true)}>Configurer un forfait</Button>}</>}</Card>
 {q.currentData&&<Card><h3>Historique des barèmes · 100 dernières versions</h3><DataTable caption="Barèmes" data={q.currentData} empty="Aucun barème." columns={[{header:"Devise",accessorKey:"currency"},{header:"Forfait",accessorFn:r=>money(r.amount,r.currency)},{header:"Début",accessorFn:r=>date(r.createdAt)},{header:"Fin",accessorFn:r=>date(r.retiredAt)},{header:"État",accessorFn:r=>r.current?"Actif":"Archivé"},{header:"Auteur",accessorKey:"createdBy"}]}/></Card>}
 {open&&manage&&<RuleEditor close={()=>setOpen(false)}/>}</div>;
}
