import { RefreshCw } from "lucide-react";
import { securityApi } from "../api/securityApi";
import { message } from "../../../shared/api/errors";
import { SessionList } from "../components/SessionList";
import { states } from "../model/types";
import { useState } from "react";
export function SessionsPage() {
  const [page, turn] = useState(1),
    [status, filter] = useState("");
  const result = securityApi.useSessionsQuery({ page, status });
  const data = result.currentData;
  return (
    <>
      <div className="row">
        <h2>Sécurité des sessions</h2>{" "}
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
        <button
          aria-label="Actualiser"
          disabled={result.isFetching}
          onClick={() => result.refetch()}
        >
          <RefreshCw />
        </button>
      </div>
      {data ? (
        <>
          {" "}
          <SessionList data={data} />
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
      ) : result.error ? (
        <p role="alert">{message(result.error)}</p>
      ) : (
        <p role="status">Chargement…</p>
      )}
    </>
  );
}
