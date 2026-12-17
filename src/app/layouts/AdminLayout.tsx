import { lazy, Suspense, useEffect, useState } from "react";
import { LibraryPage, CategoryImagePicker } from "../../features/media";

import { Auth, authApi, type Admin } from "../../features/auth";
import { OrdersPage, OrderDetailsPage } from "../../features/orders";

import { DashboardPage } from "../../features/dashboard";
import {
  allowed,
  dossierId,
  profileId,
  missionReference,
  orderReference,
  resolveRoute,
  routes,
} from "../navigation/routes";
import { TopBar } from "../navigation/TopBar";
import { Sidebar } from "../navigation/Sidebar";
import "./admin.css";
const Security = lazy(() =>
  import("../../features/security").then((m) => ({ default: m.Security })),
);
const Alerts = lazy(() =>
  import("../../features/alerts").then((m) => ({ default: m.Alerts })),
);
const RiderPay = lazy(() =>
  import("../../features/rider-pay").then((m) => ({ default: m.RiderPay })),
);
const Transactions = lazy(() =>
  import("../../features/transactions").then((m) => ({
    default: m.Transactions,
  })),
);
const Disputes = lazy(() =>
  import("../../features/disputes").then((m) => ({ default: m.Disputes })),
);
const Catalog = lazy(() =>
  import("../../features/catalog").then((m) => ({ default: m.Catalog })),
);
const Kyc = lazy(() =>
  import("../../features/kyc").then((m) => ({ default: m.Kyc })),
);
const Users = lazy(() =>
  import("../../features/users").then((m) => ({ default: m.Users })),
);
const Supervision = lazy(() => import('../../features/supervision/pages/SupervisionPage').then(m=>({default:m.SupervisionPage})));
const Missions = lazy(() =>
  import("../../features/missions").then((module) => ({
    default: module.Missions,
  })),
);
export function AdminLayout({
  user,
  exit,
}: {
  user: Admin;
  exit: (message: string) => void;
}) {
  const can = (key: string) =>
    user.superAdmin || user.permissions.includes(key);
  const [hash, change] = useState(location.hash);
  const route = resolveRoute(hash);
  const dossier = dossierId(hash);
  const account = profileId(hash);
  const mission = missionReference(hash);
  const reference = orderReference(hash);
  const prior = history.state?.returnHash;
  const disputeOrigin =
    reference &&
    can("disputes.read") &&
    can("orders.read") &&
    (prior === "#/litiges" ||
      prior === "#/litiges/fonds" ||
      prior === "#/litiges/" + reference ||
      prior === "#/litiges/" + reference + "?from=fonds")
      ? prior
      : undefined;
  const source =
    reference && hash.endsWith("?from=accueil") ? "accueil" : route?.[0];

  const [open, toggle] = useState(false);
  const [signOut, { isLoading: leaving }] = authApi.useLogoutMutation();
  useEffect(() => {
    const update = (e: HashChangeEvent) => {
      const oldHash = new URL(e.oldURL).hash;
      if (oldHash === "#/inscriptions" && dossierId(location.hash))
        history.replaceState({ fromKyc: true }, "");
      const priorFile = dossierId(oldHash);
      if (priorFile && location.hash === "#/inscriptions")
        requestAnimationFrame(() => {
          const target = document.querySelector<HTMLElement>(
            '[data-file="' + priorFile + '"]',
          );
          target?.focus({ preventScroll: true });
          target?.scrollIntoView({ block: "nearest" });
        });
      if (oldHash === "#/utilisateurs" && profileId(location.hash))
        history.replaceState({ fromRegister: true }, "");
      const priorProfile = profileId(oldHash);
      if (priorProfile && location.hash === "#/utilisateurs")
        requestAnimationFrame(() => {
          const target = document.querySelector<HTMLElement>(
            '[data-profile="' + priorProfile + '"]',
          );
          target?.focus({ preventScroll: true });
          target?.scrollIntoView({ block: "nearest" });
        });
      const previous = orderReference(new URL(e.oldURL).hash);
      if (orderReference(location.hash) && !previous) {
        history.replaceState(
          { returnHash: new URL(e.oldURL).hash || "#/accueil" },
          "",
        );
      }
      if (previous && !orderReference(location.hash)) {
        requestAnimationFrame(() => {
          const link = document.querySelector<HTMLElement>(
            '[data-order="' + previous + '"]',
          );
          link?.focus({ preventScroll: true });
          link?.scrollIntoView({ block: "nearest" });
        });
      }

      change(location.hash);
      toggle(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.title =
      (dossier
        ? "Détail du dossier"
        : account
          ? "Profil utilisateur"
          : mission
            ? "Mission #" + mission
            : reference
              ? "Commande #" + reference
              : (route?.[1] ?? "Page introuvable")) + " · Kitunga Market";
  }, [route, reference, mission, account, dossier]);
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
  if (route && !allowed(id, can))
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
      <a className="skip-to-workspace" href="#workspace" onClick={e=>{e.preventDefault();document.getElementById("workspace")?.focus();}}>Aller au contenu principal</a>
      <TopBar
        key={hash}
        user={user}
        links={links}
        logout={logout}
        leaving={leaving}
        open={open}
        toggle={() => toggle(!open)}
      />
      <Sidebar active={id} open={open} close={() => toggle(false)} can={can} />
      <main id="workspace" tabIndex={-1} className="workspace" onClick={() => toggle(false)}>
        {["audit", "roles", "sessions", "mes-sessions", "connexions"].includes(id) ? (
          <Suspense fallback={<article>Chargement…</article>}>
            <Security
              hash={hash}
              can={can}
              userId={user.id}
              superAdmin={user.superAdmin}
              onRevoked={() => {
                history.replaceState(null, "", location.pathname);
                exit("Votre session a été révoquée.");
              }}
            />
          </Suspense>
        ) : id === "alertes" ? (
          <Suspense fallback={<article>Chargement des alertes…</article>}>
            <Alerts
              hash={hash}
              can={can}
              actor={
                [user.firstName, user.lastName].join(" ").trim() ||
                "Administrateur"
              }
            />
          </Suspense>
        ) : id === "remunerations" ? (
          <Suspense fallback={<article>Chargement des rémunérations…</article>}>
            <RiderPay
              hash={hash}
              can={can}
              actor={
                [user.firstName, user.lastName].join(" ").trim() ||
                "Administrateur"
              }
            />
          </Suspense>
        ) : id === "transactions" ? (
          <Suspense fallback={<article>Chargement des mouvements…</article>}>
            <Transactions
              hash={hash}
              can={can}
              actorId={user.id}
            />
          </Suspense>
        ) : id === "litiges" || disputeOrigin ? (
          <>
            <div hidden={!!reference}>
              <Suspense fallback={<article>Chargement des dossiers…</article>}>
                <Disputes
                  actorId={user.id}
                  hash={disputeOrigin ?? hash}
                  can={can}
                  actor={
                    [user.firstName, user.lastName].join(" ").trim() ||
                    "Administrateur"
                  }
                />
              </Suspense>
            </div>
            {reference && disputeOrigin && (
              <OrderDetailsPage
                reference={reference}
                canAudit={can("audit.read")}
                canEscrow={can("escrow.read")}
                canMissions={can("missions.read")}
                backTo={disputeOrigin.slice(2)}
              />
            )}
          </>
        ) : id === "catalogue" ? (
          <Suspense fallback={<article>Chargement du catalogue…</article>}>
            <Catalog
              hash={hash}
              manage={can("catalog.manage")}
              canInventory={can("inventory.read")}
              canPricing={can("pricing.read")}
              ImagePicker={CategoryImagePicker}
            />
          </Suspense>
        ) : id === "inscriptions" ? (
          <Suspense
            fallback={<article role="status">Chargement des dossiers…</article>}
          >
            <Kyc
              id={dossier}
              can={can}
              actor={
                [user.firstName, user.lastName].join(" ").trim() ||
                "Administrateur"
              }
            />
          </Suspense>
        ) : id === "utilisateurs" ? (
          <Suspense
            fallback={
              <article role="status">Chargement des utilisateurs…</article>
            }
          >
            <Users
              actorId={user.id}
              superAdmin={user.superAdmin}
              id={account}
              can={can}
              actor={
                [user.firstName, user.lastName].join(" ").trim() ||
                "Administrateur"
              }
            />
          </Suspense>
        ) : id === "supervision" ? (
          <Suspense fallback={<article role="status">Chargement de la supervision…</article>}><Supervision /></Suspense>
        ) : id === "missions" ? (
          <Suspense
            fallback={<article role="status">Chargement des missions…</article>}
          >
            <Missions
              reference={mission}
              canAssign={can("missions.assign") && can("riders.location.read")}
              canPay={can("rider.pay.read")}
              canLocate={can("riders.location.read")}
              canManageIncidents={can("missions.incidents.manage")}
              canReadOrders={can("orders.read")}
            />
          </Suspense>
        ) : source === "accueil" || source === "commandes" ? (
          <>
            <div hidden={!!reference}>
              {source === "accueil" ? (
                <DashboardPage canOrders={can("orders.read")} canRead={["orders.read", "escrow.read", "missions.read", "disputes.read"].some(can)} />
              ) : (
                <OrdersPage />
              )}
            </div>
            {reference && (
              <OrderDetailsPage
                reference={reference}
                canAudit={can("audit.read")}
                canEscrow={can("escrow.read")}
                canMissions={can("missions.read")}
                backTo={source}
              />
            )}
          </>
        ) : (
          <article>
            {id === "mediatheque" ? (
              <LibraryPage can={can} />
            ) : (
              <>
                <h2>{route?.[1] ?? "Page introuvable"}</h2>
                <p>
                  {route
                    ? "Ce module est en préparation."
                    : "Cette adresse ne correspond à aucune rubrique."}
                </p>
                <a href="#/accueil">Retour au tableau de bord</a>
              </>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
