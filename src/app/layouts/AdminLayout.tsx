import { Images, LogOut, Users, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { LibraryPage } from "../../features/media";
import { SessionsPage, PermissionsPage } from "../../features/security";
import { authApi, type Admin } from "../../features/auth";
import { Brand } from "../../shared/brand/Brand";
export function AdminLayout({
  user,
  exit,
}: {
  user: Admin;
  exit: (s: string) => void;
}) {
  const can = (p: string) => user.superAdmin || user.permissions.includes(p);
  const rights = can("users.read"),
    sessions = can("security.read") && can("sessions.read");
  const [view, change] = useState<"permissions" | "sessions" | "media">(
    rights ? "permissions" : sessions ? "sessions" : "media",
  );
  const [signOut, { isLoading: leaving }] = authApi.useLogoutMutation();
  async function logout() {
    try {
      await signOut().unwrap();
      exit("Déconnexion réussie.");
    } catch {
      exit("Session fermée localement. Déconnexion distante non confirmée.");
    }
  }
  return (
    <main className="console">
      <header>
        <Brand />
        <span>
          {user.firstName} {user.lastName}
        </span>
        <button disabled={leaving} onClick={logout}>
          <LogOut />
          Déconnexion
        </button>
      </header>
      <article>
        <nav>
          {rights && (
            <button
              aria-pressed={view === "permissions"}
              onClick={() => change("permissions")}
            >
              <Users />
              Rôles et accès
            </button>
          )}
          {sessions && (
            <button
              aria-pressed={view === "sessions"}
              onClick={() => change("sessions")}
            >
              <ShieldCheck />
              Sessions
            </button>
          )}
          <button
            aria-pressed={view === "media"}
            onClick={() => change("media")}
          >
            <Images />
            Médiathèque
          </button>
        </nav>
        {view === "media" ? (
          <LibraryPage can={can} />
        ) : view === "permissions" && rights ? (
          <PermissionsPage />
        ) : view === "sessions" && sessions ? (
          <SessionsPage />
        ) : (
          <h2>Vous n’avez pas accès à ces registres.</h2>
        )}
      </article>
    </main>
  );
}
