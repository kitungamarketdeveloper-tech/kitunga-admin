import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { securityApi } from "../api/securityApi";
import { message } from "../../../shared/api/errors";
import { SessionList } from "../components/SessionList";
import { RevokeDialog } from "../components/RevokeDialog";
import { states, type Rights, type SessionRow } from "../model/types";
import { stamp } from "../model/audit";
import { Button } from "../../../shared/ui/button";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Card } from "../../../shared/ui/card";
import { Pagination } from "../../../shared/ui/pagination";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
export function SessionsPage({
  rights,
  onRevoked,
}: {
  rights: Rights;
  onRevoked: () => void;
}) {
  const [page, turn] = useState(1),
    [status, filter] = useState(""),
    [selected, select] = useState<SessionRow>(),
    [notice, set] = useState("");
  const result = securityApi.useSessionsQuery({ page, status });
  const data = result.currentData,
    s = data?.summary;
  return (
    <div className="au-sessions">
      <div className="ds-row">
        <h2>Accès privilégiés et contrôle des sessions</h2>
        <div className="au-controls">
          <NativeSelect
            aria-label="État des sessions"
            value={status}
            onChange={(e) => {
              filter(e.target.value);
              turn(1);
              set("");
            }}
          >
            <option value="">Tous les états</option>
            {Object.entries(states).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </NativeSelect>
          <Button
            aria-label="Actualiser les sessions"
            disabled={result.isFetching}
            onClick={() => result.refetch()}
          >
            <RefreshCw />
          </Button>
        </div>
      </div>
      {notice && <p role="status">{notice}</p>}
      {result.error ? (
        <p role="alert">{message(result.error)}</p>
      ) : data && s ? (
        <>
          <FinanceMetrics
            items={[
              ["Ma vérification MFA", stamp(s.mfaVerifiedAt, true)],
              [
                "Sessions actives",
                s.activeSessions,
                s.verifiedActiveSessions + " avec MFA et compte actif",
              ],
              ["Échecs de connexion sur 24 h", s.failedLogins24h],
            ]}
          />
          <div className="ds-note warning">
            <b>
              {data.items.length
                ? "Heure de Kinshasa · " + data.total + " résultat(s)"
                : "Aucune session à afficher"}
            </b>
            <small>
              Les indicateurs couvrent l’ensemble des sessions, indépendamment
              du filtre. Les informations absentes restent non renseignées.
            </small>
          </div>
          <Card className="ds-table">
            <h3>Journal des connexions et sessions</h3>
            <SessionList data={data} rights={rights} select={select} />
            <Pagination
              page={page}
              total={Math.ceil(data.total / 20)}
              onChange={turn}
            />
          </Card>
          <div className="ds-note">
            La révocation ferme l’accès de la session sélectionnée. Les autres
            sessions restent ouvertes.
          </div>
        </>
      ) : (
        <p role="status">Chargement des sessions…</p>
      )}
      {selected && (
        <RevokeDialog
          row={selected}
          rights={rights}
          cancel={() => select(undefined)}
          done={() => {
            if (selected.current) return onRevoked();
            select(undefined);
            set("Session révoquée.");
            if (data?.items.length === 1 && page > 1 && status === "ACTIVE")
              turn(page - 1);
          }}
        />
      )}
    </div>
  );
}
