import {useState} from "react";
import {Card} from "../../../shared/ui/card";
import {Button} from "../../../shared/ui/button";
import {Pagination} from "../../../shared/ui/pagination";
import {DataTable} from "../../../shared/ui/data-table";
import {catalogApi} from "../api/catalogApi";
import {date} from "../model/live";
export function InventoryPanel({id}:{id:string}){
 const [page,setPage]=useState(1),[reservationPage,setReservationPage]=useState(1);
 const stock=catalogApi.useProductInventoryQuery(id),movements=catalogApi.useProductMovementsQuery({id,page}),reservations=catalogApi.useProductReservationsQuery({id,page:reservationPage});
 const s=stock.currentData;
 return <Card><h3>Stock et réservations</h3>
  {stock.isError?<p role="alert">Stock indisponible. <Button onClick={()=>stock.refetch()}>Réessayer</Button></p>:!s?<p role="status">Chargement…</p>:<dl><dt>Physique</dt><dd>{s.physical} {s.unit}</dd><dt>Réservé</dt><dd>{s.reserved}</dd><dt>Disponible</dt><dd>{s.available}</dd><dt>Seuil bas</dt><dd>{s.lowThreshold}</dd><dt>État</dt><dd>{s.status}</dd></dl>}
  <h3>Mouvements</h3>{movements.isError?<p role="alert">Historique indisponible. <Button onClick={()=>movements.refetch()}>Réessayer</Button></p>:!movements.currentData?<p>Chargement…</p>:<><DataTable caption="Mouvements" data={movements.currentData.items} empty="Aucun mouvement." columns={[{header:"Date",accessorFn:m=>date(m.createdAt)},{header:"Type",accessorKey:"kind"},{header:"Physique Δ",accessorKey:"physicalDelta"},{header:"Réservé Δ",accessorKey:"reservedDelta"},{header:"Motif",accessorKey:"reason"}]}/><Pagination page={page} total={Math.ceil(movements.currentData.total/movements.currentData.limit)} onChange={setPage}/></>}
  <h3>Réservations</h3>{reservations.isError?<p role="alert">Réservations indisponibles. <Button onClick={()=>reservations.refetch()}>Réessayer</Button></p>:!reservations.currentData?<p>Chargement…</p>:<><DataTable caption="Réservations" data={reservations.currentData.items} empty="Aucune réservation." columns={[{header:"Référence",accessorKey:"reference"},{header:"Quantité",accessorKey:"quantity"},{header:"État",accessorFn:r=>r.awaitingExpiry?"Expiration en attente":r.status},{header:"Expire le",accessorFn:r=>date(r.expiresAt)}]}/><Pagination page={reservationPage} total={Math.ceil(reservations.currentData.total/reservations.currentData.limit)} onChange={setReservationPage}/></>}
 </Card>;
}
