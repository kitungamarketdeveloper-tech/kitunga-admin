import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {alertsApi} from "../api/alertsApi";
import {controlLabels,date} from "../model/live";
export function NetworksPage({can}:{can:(p:string)=>boolean}){
 const allowed=can("reconciliation.read"),q=alertsApi.useAlertControlsQuery(undefined,{skip:!allowed,pollingInterval:30000}),d=q.currentData;
 return <div className="live-alerts"><Card><h3>Surveillance des transactions et réseaux</h3><p>Les opérateurs M-Pesa, Airtel Money et Orange Money ne disposent pas ici de sondes réseau en temps réel. Les indicateurs ci-dessous proviennent des contrôles internes, sans présumer de leur disponibilité.</p>
 {!allowed?<p>Permission reconciliation.read requise pour les contrôles financiers.</p>:q.isError?<p role="alert">Contrôles indisponibles. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<><p>Dernier instantané : {date(d.asOf)} · actualisation toutes les 30 secondes</p><div className="ds-metrics">{d.controls.map(c=><Card key={c.code}><h3>{controlLabels[c.code]??c.code}</h3><strong className={c.count!=="0"?"al-critical":""}>{c.count}</strong></Card>)}</div><p>Les compteurs d’observations sont historiques et ne représentent pas nécessairement des dossiers encore ouverts.</p><Button disabled={q.isFetching} onClick={()=>q.refetch()}>Actualiser</Button></>}
 </Card><Card><h3>Registres de vérification</h3><p>Un résultat PSP incertain ne doit jamais entraîner une nouvelle émission automatique.</p><div className="ds-chips">{can("payments.read")&&<Button asChild><a href="#/transactions/paiements">Encaissements</a></Button>}{can("disbursements.read")&&<Button asChild><a href="#/transactions/decaissements">Décaissements</a></Button>}{allowed&&<Button asChild><a href="#/transactions/rapprochements">Rapprochements</a></Button>}</div></Card></div>;
}
