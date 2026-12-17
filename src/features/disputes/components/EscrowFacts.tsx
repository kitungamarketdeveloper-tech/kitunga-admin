import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {disputesApi} from "../api/disputesApi";
import {money,states,date} from "../model/live";
export function EscrowFacts({orderId,can}:{orderId:string;can:(p:string)=>boolean}){
 const q=disputesApi.useCaseEscrowQuery(orderId),d=q.currentData,e=d?.escrow;
 return <Card><h3>Séquestre de la commande</h3>{q.isError?<p role="alert">Séquestre indisponible. <Button onClick={()=>q.refetch()}>Réessayer</Button></p>:!d?<p>Chargement…</p>:<>
 <p>Commande {can("orders.read")?<a href={"#/commandes/"+d.reference}>{d.reference}</a>:d.reference}</p>
 {!e?<p>Aucun séquestre alloué.</p>:<><dl><dt>État comptable</dt><dd>{states[e.state]}</dd><dt>Marchandises</dt><dd>{money(e.gross,e.currency)}</dd><dt>Livraison</dt><dd>{money(e.deliveryFee,e.currency)}</dd><dt>Commission</dt><dd>{money(e.commission,e.currency)}</dd><dt>Net Farmer</dt><dd>{money(e.net,e.currency)}</dd><dt>Allocation</dt><dd>{date(e.allocatedAt)}</dd><dt>Dernier règlement / blocage</dt><dd>{date(e.settledAt)}</dd></dl>
 {can("missions.read")&&e.missionId&&<a href={"#/missions/"+e.missionId}>Consulter la mission</a>}
 <p>Un litige ouvert peut bloquer la libération sans changer immédiatement l’état comptable. Aucun transfert PSP n’est confirmé par cet état.</p></>}
 </>}</Card>;
}
