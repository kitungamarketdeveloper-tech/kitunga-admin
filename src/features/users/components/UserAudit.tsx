import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { usersApi } from "../api/usersApi";
import { date } from "../model/directory";
export function UserAudit({ id }: { id: string }) {
 const query = usersApi.useDirectoryAuditQuery(id);
 return <Card className="profile-audit"><h3>Journal d’audit du compte</h3><small>100 événements récents au maximum.</small>
  {query.isError ? <p role="alert">Journal indisponible. <Button onClick={() => query.refetch()}>Réessayer</Button></p> :
   !query.currentData ? <p role="status">Chargement…</p> :
   !query.currentData.length ? <p>Aucun événement enregistré.</p> :
   query.currentData.map(event => <p key={event.id}><strong>{event.action} · {date(event.createdAt)}</strong> · {event.actorRole ?? event.actorId ?? "Non renseigné"}{event.details?.reason && <span> · {event.details.reason}</span>}</p>)}
 </Card>;
}
