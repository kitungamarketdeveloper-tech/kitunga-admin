import { useEffect, useState } from "react";
import { LibraryPage } from "../../features/media";
import { SessionsPage, PermissionsPage } from "../../features/security";
import { Auth, authApi, type Admin } from "../../features/auth";
import { DashboardPage } from "../../features/dashboard";
import { allowed, resolveRoute, routes, tools } from "../navigation/routes";
import { TopBar } from "../navigation/TopBar";
import { Sidebar } from "../navigation/Sidebar";
import "./admin.css";
export function AdminLayout({
  user,
  exit,
}: {
  user: Admin;
  exit: (message: string) => void;
}) {
  const can = (key: string) =>
    user.superAdmin || user.permissions.includes(key);
  const [route, change] = useState(() => resolveRoute(location.hash));
  const [open, toggle] = useState(false);
  const [signOut, { isLoading: leaving }] = authApi.useLogoutMutation();
  useEffect(() => {
    const update = () => {
      change(resolveRoute(location.hash));
      toggle(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.title = (route?.[1] ?? "Page introuvable") + " · Kitunga Market";
  }, [route]);
  async function logout() {
    try {
      await signOut().unwrap();
      exit("Déconnexion réussie.");
    } catch {
      exit("Session fermée localement. Déconnexion distante non confirmée.");
    }
    history.replaceState(null, "", location.pathname);
  }
  const id = route?.[0] ?? "";
  if (!allowed(id, can))
    return (
      <Auth
        notice=""
        denied={{
          back: () => {
            location.hash = "/accueil";
          },
          logout,
        }}
        load={async () => {}}
      />
    );
  const links = routes.filter(([key]) => allowed(key, can));
  return (
    <div
      className="console"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          toggle(false);
          document.getElementById("nav-toggle")?.focus();
        }
      }}
    >
      <TopBar
        key={id}
        user={user}
        links={links}
        logout={logout}
        leaving={leaving}
        open={open}
        toggle={() => toggle(!open)}
      />
      <Sidebar active={id} open={open} close={() => toggle(false)} />
      <main className="workspace" onClick={() => toggle(false)}>
        {id === "accueil" ? (
          <DashboardPage />
        ) : (
          <article>
            {id === "mediatheque" ? (
              <LibraryPage can={can} />
            ) : id === "roles" ? (
              <PermissionsPage />
            ) : id === "sessions" ? (
              <SessionsPage />
            ) : (
              <>
                <h2>{route?.[1] ?? "Page introuvable"}</h2>
                <p>
                  {route
                    ? "Ce module est en préparation."
                    : "Cette adresse ne correspond à aucune rubrique."}
                </p>
                {tools
                  .filter(
                    ([key]) =>
                      allowed(key, can) &&
                      (id === "audit"
                        ? key !== "mediatheque"
                        : id === "catalogue" && key === "mediatheque"),
                  )
                  .map(([key, label]) => (
                    <p key={key}>
                      <a href={"#/" + key}>{label}</a>
                    </p>
                  ))}
                <a href="#/accueil">Retour au tableau de bord</a>
              </>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
