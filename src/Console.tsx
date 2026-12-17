import { Library } from "./Library";
import { Images } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Check,
  Minus,
  LogOut,
  ShieldCheck,
  Users,
  RefreshCw,
} from "lucide-react";
import { api, message, type Admin } from "./api";
import { Brand } from "./Brand";
type Matrix = {
  roles: { code: string; label: string }[];
  rows: {
    code: string;
    roles: string[];
    label: string;
    grantedToCurrentAdmin: boolean;
  }[];
};
const states = { ACTIVE: "Active", REVOKED: "Révoquée", EXPIRED: "Expirée" };
type Registry = {
  total: number;
  summary: {
    activeSessions: number;
    verifiedActiveSessions: number;
    failedLogins24h: number;
    mfaVerifiedAt: string;
  };
  items: {
    id: string;
    current: boolean;
    userId: string;
    currentAdminName: string | null;
    userAgent: string | null;
    originIp: string | null;
    createdAt: string | null;
    lastSeenAt: string | null;
    status: keyof typeof states;
    accountActive: boolean;
  }[];
};
const date = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("fr-CD", {
        timeZone: "Africa/Kinshasa",
        dateStyle: "short",
        timeStyle: "short",
      })
    : "—";
function mark(ok: boolean) {
  return ok ? (
    <Check className="yes" aria-label="Oui" />
  ) : (
    <Minus aria-label="Non" />
  );
}
function Rights({ data }: { data: Matrix }) {
  return (
    <>
      <p>
        Les colonnes par profil présentent les droits de référence. « Mes droits
        » indique vos autorisations administratives actuelles.
      </p>
      <section className="scroll">
        <table>
          <thead>
            <tr>
              <th>Permission</th>
              {data.roles.map((r) => (
                <th key={r.code}>{r.label}</th>
              ))}
              <th>Mes droits</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => (
              <tr key={row.code}>
                <th>{row.label}</th>
                {data.roles.map((r) => (
                  <td key={r.code}>{mark(row.roles.includes(r.code))}</td>
                ))}
                <td>{mark(row.grantedToCurrentAdmin)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
function Sessions({ data }: { data: Registry }) {
  const s = data.summary;
  return (
    <>
      <div className="stats">
        <section>
          Ma vérification MFA<b>{date(s.mfaVerifiedAt)}</b>
        </section>
        <section>
          Sessions actives<b>{s.activeSessions}</b>dont{" "}
          {s.verifiedActiveSessions} avec MFA et compte actif
        </section>
        <section>
          Échecs de connexion sur 24 h<b>{s.failedLogins24h}</b>
        </section>
      </div>
      <p>Heure de Kinshasa · {data.total} résultat(s)</p>
      {data.items.length ? (
        <section className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Utilisateur",
                  "Appareil et origine",
                  "Début",
                  "Dernière activité",
                  "État",
                ].map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.items.map((r) => (
                <tr key={r.id}>
                  <th>
                    {r.currentAdminName || r.userId}
                    {r.current && <small>Session actuelle</small>}
                    {!r.accountActive && <small>Compte suspendu</small>}
                  </th>
                  <td>
                    <details>
                      <summary>{r.originIp || "Origine inconnue"}</summary>
                      {r.userAgent || "Appareil inconnu"}
                    </details>
                  </td>
                  <td>{date(r.createdAt)}</td>
                  <td>{date(r.lastSeenAt)}</td>
                  <td>{states[r.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <section>Aucune session pour cette sélection.</section>
      )}
    </>
  );
}
export function Console({
  user,
  exit,
}: {
  user: Admin;
  exit: (s: string) => void;
}) {
  const can = (p: string) => user.superAdmin || user.permissions.includes(p);
  const rights = can("users.read"),
    sessions = can("security.read") && can("sessions.read");
  const [library, openLibrary] = useState(!rights && !sessions);
  const [matrix, select] = useState(rights),
    [page, turn] = useState(1),
    [status, filter] = useState(""),
    [tick, reload] = useState(0);
  const [result, set] = useState<{
    key: string;
    data?: Matrix | Registry;
    error?: string;
  }>();
  const [leaving, leave] = useState(false);
  const route = matrix
    ? "access-matrix"
    : "sessions?page=" +
      page +
      "&limit=20" +
      (status ? "&status=" + status : "");
  const key = route + ":" + tick,
    enabled = !library && (matrix ? rights : sessions);
  useEffect(() => {
    let live = true;
    if (enabled)
      api<Matrix | Registry>("admin/security/" + route)
        .then((data) => {
          if (live) set({ key, data });
        })
        .catch((e) => {
          if (live) {
            if (e === 401) exit("Session expirée. Reconnectez-vous.");
            else set({ key, error: message(e) });
          }
        });
    return () => {
      live = false;
    };
  }, [key, enabled]);
  async function logout() {
    leave(true);
    try {
      await api("auth/admin/logout", {});
      exit("Déconnexion réussie.");
    } catch {
      leave(false);
      window.alert("Déconnexion non confirmée. Réessayez.");
    }
  }
  const data = result?.key === key ? result.data : undefined;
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
              aria-pressed={!library && matrix}
              onClick={() => {
                select(true);
                openLibrary(false);
              }}
            >
              <Users />
              Rôles et accès
            </button>
          )}
          {sessions && (
            <button
              aria-pressed={!library && !matrix}
              onClick={() => {
                select(false);
                openLibrary(false);
              }}
            >
              <ShieldCheck />
              Sessions
            </button>
          )}
          <button aria-pressed={library} onClick={() => openLibrary(true)}>
            <Images />
            Médiathèque
          </button>
        </nav>
        {library ? (
          <Library can={can} exit={exit} />
        ) : !enabled ? (
          <h2>Vous n’avez pas accès à ces registres.</h2>
        ) : (
          <>
            <div className="row">
              <h2>
                {matrix ? "Permissions applicatives" : "Sécurité des sessions"}
              </h2>
              {!matrix && (
                <select
                  aria-label="État des sessions"
                  value={status}
                  onChange={(e) => {
                    filter(e.target.value);
                    turn(1);
                  }}
                >
                  <option value="">Tous les états</option>
                  {Object.entries(states).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              )}
              <button
                aria-label="Actualiser"
                onClick={() => reload((t) => t + 1)}
              >
                <RefreshCw />
              </button>
            </div>
            {data ? (
              "roles" in data ? (
                <Rights data={data} />
              ) : (
                <>
                  <Sessions data={data} />
                  <footer>
                    <button disabled={page <= 1} onClick={() => turn(page - 1)}>
                      Précédent
                    </button>
                    Page {page}
                    <button
                      disabled={page * 20 >= data.total}
                      onClick={() => turn(page + 1)}
                    >
                      Suivant
                    </button>
                  </footer>
                </>
              )
            ) : result?.key === key ? (
              <p role="alert">{result.error}</p>
            ) : (
              <p role="status">Chargement…</p>
            )}
          </>
        )}
      </article>
    </main>
  );
}
