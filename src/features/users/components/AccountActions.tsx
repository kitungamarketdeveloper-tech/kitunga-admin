import { useRef, useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Textarea } from "../../../shared/ui/textarea";
import { usersApi } from "../api/usersApi";
import { roles, mayManage, mayChangeRole, validReason, type DirectoryUser } from "../model/directory";
export function AccountActions({ user, actorId, superAdmin, can }: {
 user: DirectoryUser; actorId: string; superAdmin: boolean; can: (key: string) => boolean;
}) {
 const [action, setAction] = useState<"status" | "role" | "">(""), [reason, setReason] = useState(""), [notice, setNotice] = useState("");
 const [status, statusResult] = usersApi.useChangeUserStatusMutation();
 const [role, roleResult] = usersApi.useChangeUserRoleMutation();
 const busy = statusResult.isLoading || roleResult.isLoading;
 const lock = useRef(false);
 const allowed = mayManage(user, actorId, superAdmin, can("users.manage"));
 const canRole = mayChangeRole(user, actorId, superAdmin, can("users.manage"));
 const nextRole = user.role === "CUSTOMER" ? "FARMER" : "CUSTOMER";
 async function submit() {
  if (lock.current || !allowed || !validReason(reason) || !action || (action === "role" && !canRole)) return;
  lock.current = true;
  try {
   if (action === "status") await status({ id: user.id, active: !user.active, reason: reason.trim() }).unwrap();
   else await role({ id: user.id, role: nextRole, reason: reason.trim() }).unwrap();
   setNotice("Décision enregistrée par le serveur."); setAction(""); setReason("");
  } catch { setNotice("Décision non confirmée. Actualisez le profil avant de réessayer."); }
  finally { lock.current = false; }
 }
 return <Card className="profile-actions">
  <h2>Sécurité du compte</h2>
  {!allowed ? <p>Consultation seule : compte protégé ou droits insuffisants.</p> :
   <>
    <p>Une suspension révoque les accès et désactive notamment la disponibilité Rider. La réactivation ne rétablit pas les anciennes sessions ni les autorisations révoquées.</p>
    {!action && <>
     <Button variant={user.active ? "destructive" : "outline"} disabled={busy} onClick={() => { setAction("status"); setReason(""); setNotice(""); }}>{user.active ? "Suspendre le compte" : "Réactiver le compte"}</Button>
     {canRole && <Button variant="outline" disabled={busy} onClick={() => { setAction("role"); setReason(""); setNotice(""); }}>Changer le rôle vers {roles[nextRole]}</Button>}
    </>}
    {action && <div>
     <p>{action === "status" ? (user.active ? "Confirmer la suspension ?" : "Confirmer la réactivation ?") : "Confirmer le changement vers " + roles[nextRole] + " ? Cette opération réinitialise les accès et les vérifications concernées."}</p>
     <Textarea aria-label="Motif obligatoire" value={reason} maxLength={500} disabled={busy} onChange={e => setReason(e.target.value)} />
     <Button disabled={busy || !validReason(reason)} onClick={submit}>Confirmer</Button>{" "}
     <Button variant="outline" disabled={busy} onClick={() => { setAction(""); setReason(""); }}>Annuler</Button>
    </div>}
   </>}
  {notice && <p role="status">{notice}</p>}
 </Card>;
}
