import { ArrowLeft } from "lucide-react";
import { Button } from "../../shared/ui/button";
import { AuditPage } from "./pages/AuditPage";
import { AuditDetailsPage } from "./pages/AuditDetailsPage";
import { PermissionsPage } from "./pages/PermissionsPage";
import { OwnSessionsPage } from "./pages/OwnSessionsPage";
import { LoginEventsPage } from "./pages/LoginEventsPage";
import { SessionsPage } from "./pages/SessionsPage";
import type { Rights } from "./model/types";
import "../../shared/ui/finance.css";
import "./security.css";
export function Security({
  hash,
  onRevoked,
  ...rights
}: Rights & { hash: string; onRevoked: () => void }) {
  const [, path, id] = hash.split("/"),
    { can } = rights;
  const roles = can("users.read"),
    sessions = can("security.read") && can("sessions.read");
  const [title, subtitle] =
    path === "mes-sessions" ? ["Mes sessions","Gestion de mes connexions"] : path === "connexions" ? ["Événements de connexion","Surveillance de l’authentification"] : path === "roles"
      ? ["Rôles & accès", "Droits métier par profil"]
      : path === "sessions"
        ? [
            "Sécurité des sessions",
            "Authentification et gestion des accès privilégiés",
          ]
        : id
          ? [
              "Détail d’un événement",
              "Traçabilité des décisions et justification associée",
            ]
          : [
              "Journal d’audit",
              "Traçabilité des décisions sur les comptes, dossiers et règles",
            ];
  const back =
    path === "sessions" && roles
      ? "#/roles"
      : can("audit.read")
        ? "#/audit"
        : "#/accueil";
  return (
    <div className="ds au">
      <div className="ds-head">
        {(id || path !== "audit") && (
          <Button asChild>
            <a href={back}>
              <ArrowLeft />
              Retour
            </a>
          </Button>
        )}
        <div>
          <h1>{title}</h1>
          <small>{subtitle}</small>
        </div>
      </div>
      <div className="ds-body">
        <div className="ds-chips">{can("audit.read")&&<Button asChild><a href="#/audit">Audit</a></Button>}{roles&&<Button asChild><a href="#/roles">Permissions</a></Button>}{sessions&&<Button asChild><a href="#/sessions">Sessions administratives</a></Button>}{can("security.read")&&<Button asChild><a href="#/connexions">Connexions</a></Button>}<Button asChild><a href="#/mes-sessions">Mes sessions</a></Button></div>
        {path === "mes-sessions" ? <OwnSessionsPage userId={rights.userId} onRevoked={onRevoked}/> : path === "connexions" ? (can("security.read")?<LoginEventsPage canUsers={roles}/>:<p>Accès refusé.</p>) : path === "sessions" ? (
          <SessionsPage rights={rights} onRevoked={onRevoked} />
        ) : path === "roles" ? (
          <PermissionsPage sessions={sessions} />
        ) : (
          <>
            <div hidden={!!id}>
              <AuditPage roles={roles} sessions={sessions} />
            </div>
            {id && <AuditDetailsPage id={id} can={can} />}
          </>
        )}
      </div>
    </div>
  );
}
