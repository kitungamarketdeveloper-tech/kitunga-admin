import { useRef, useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Textarea } from "../../../shared/ui/textarea";
import { usersApi } from "../api/usersApi";
import { mayManage, validReason, type DirectoryUser } from "../model/directory";
export function PermissionEditor({ user, actorId, superAdmin, can }: { user: DirectoryUser; actorId: string; superAdmin: boolean; can: (key: string) => boolean }) {
 const allowed = user.role === "ADMIN" && superAdmin && mayManage(user, actorId, superAdmin, can("users.manage"));
 const catalog = usersApi.useUserAccessCatalogQuery(undefined, { skip: !allowed });
 const [edit, setEdit] = useState(false), [selected, setSelected] = useState<string[]>([]), [reason, setReason] = useState(""), [notice, setNotice] = useState("");
 const [save, result] = usersApi.useChangeUserPermissionsMutation();
 const locked = useRef(false);
 async function submit() {
  if (!allowed || !edit || !catalog.currentData || !validReason(reason) || locked.current) return;
  locked.current = true;
  try {
   await save({ id: user.id, permissions: selected, reason: reason.trim() }).unwrap();
   setEdit(false); setReason(""); setNotice("Permissions enregistrées. Les anciennes sessions ont été révoquées.");
  } catch { setNotice("Modification non confirmée. Actualisez le profil."); }
  finally { locked.current = false; }
 }
 if (user.role !== "ADMIN") return null;
 return <Card className="profile-actions">
  <h2>Permissions administratives</h2>
  {user.superAdmin ? <p>Super-administrateur : accès complet, compte protégé.</p> :
   <>
    <p>{user.permissions.length} permission(s) attribuée(s).</p>
    {!edit && <div className="live-permission-list">{user.permissions.map(p => <span key={p.permission}>{p.permission}</span>)}</div>}
    {allowed && !edit && <Button variant="outline" onClick={() => { setSelected(user.permissions.map(p => p.permission)); setReason(""); setNotice(""); setEdit(true); }}>Modifier les permissions</Button>}
    {allowed && edit && <>
     {catalog.isError ? <p role="alert">Catalogue indisponible. <Button onClick={() => catalog.refetch()}>Réessayer</Button></p> :
      !catalog.currentData ? <p role="status">Chargement des permissions…</p> :
      <div className="live-permission-list">{catalog.currentData.permissions.map(p => <label key={p}><input type="checkbox" checked={selected.includes(p)} disabled={result.isLoading} onChange={e => setSelected(prev => e.target.checked ? [...prev, p] : prev.filter(v => v !== p))} />{p}</label>)}</div>}
     <Textarea aria-label="Justification des permissions" maxLength={500} value={reason} disabled={result.isLoading} onChange={e => setReason(e.target.value)} />
     <Button disabled={result.isLoading || !catalog.currentData || !validReason(reason)} onClick={submit}>Confirmer les permissions</Button>
     <Button variant="outline" disabled={result.isLoading} onClick={() => setEdit(false)}>Annuler</Button>
    </>}
   </>}
  {notice && <p role="status">{notice}</p>}
 </Card>;
}
