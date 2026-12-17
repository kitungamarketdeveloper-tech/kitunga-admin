import { ArrowLeft } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { usersApi } from "../api/usersApi";
import { date, roles, statuses, statusClass, userName } from "../model/directory";
import { AccountActions } from "../components/AccountActions";
import { PermissionEditor } from "../components/PermissionEditor";
import { SpecializedFacts } from "../components/SpecializedFacts";
import { UserSessions } from "../components/UserSessions";
import { UserAudit } from "../components/UserAudit";
export function UserProfilePage({ id, actorId, superAdmin, can }: { id: string; actorId: string; superAdmin: boolean; can: (key: string) => boolean }) {
 const query = usersApi.useDirectoryUserQuery(id, { refetchOnMountOrArgChange: true });
 const user = query.currentData;
 const email=user?.role==="ADMIN"?user.adminIdentity?.email:user?.role==="CUSTOMER"?user.customerProfile?.email:undefined;
 return <div className="users">
  <div className="users-heading"><Button variant="ghost" asChild><a className="profile-link" href="#/utilisateurs"><ArrowLeft />Retour</a></Button><h1>Profil utilisateur</h1></div>
  <div className="users-body">
   {query.isError ? <p role="alert">Utilisateur indisponible. <Button onClick={() => query.refetch()}>Réessayer</Button></p> :
    !user ? <p role="status">Chargement…</p> : <>
     <div className="profile-heading"><h2>{userName(user)}</h2><span className={"user-badge " + statusClass(user.status)}>{statuses[user.status]}</span></div>
     <div className="profile-grid">
      <Card className="identity-facts"><h2>Identité du compte</h2><dl>
       <dt>Identifiant</dt><dd>{user.id}</dd><dt>Rôle</dt><dd>{roles[user.role]}</dd>
       <dt>Téléphone</dt><dd>{user.phone}</dd><dt>Création</dt><dd>{date(user.createdAt)}</dd>
       <dt>Dernière activité</dt><dd>{date(user.lastActivityAt)}</dd>
       {email && <><dt>Email</dt><dd>{email}</dd></>}
      </dl></Card>
      <SpecializedFacts user={user} can={can} />
      <AccountActions user={user} actorId={actorId} superAdmin={superAdmin} can={can} />
      <PermissionEditor user={user} actorId={actorId} superAdmin={superAdmin} can={can} />
     </div>
     {can("sessions.read") && <UserSessions key={user.id} user={user} actorId={actorId} superAdmin={superAdmin} can={can}/>}
     {can("audit.read") && <UserAudit id={id} />}
    </>}
  </div>
 </div>;
}
