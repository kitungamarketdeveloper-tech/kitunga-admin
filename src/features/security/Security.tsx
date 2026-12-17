import { ArrowLeft } from "lucide-react";
import { Button } from "../../shared/ui/button";
import { AuditPage } from "./pages/AuditPage";
import { AuditDetailsPage } from "./pages/AuditDetailsPage";
import { PermissionsPage } from "./pages/PermissionsPage";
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
    path === "roles"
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
        {path === "sessions" ? (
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
