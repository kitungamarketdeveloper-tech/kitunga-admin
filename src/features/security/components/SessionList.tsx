import { states, type Registry } from "../model/types";
const date = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("fr-CD", {
        timeZone: "Africa/Kinshasa",
        dateStyle: "short",
        timeStyle: "short",
      })
    : "—";
export function SessionList({ data }: { data: Registry }) {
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
