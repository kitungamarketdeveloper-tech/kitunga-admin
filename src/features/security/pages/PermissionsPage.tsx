import { RefreshCw, ArrowRight } from "lucide-react";
import { securityApi } from "../api/securityApi";
import { message } from "../../../shared/api/errors";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { PermissionsTable } from "../components/PermissionsTable";
export function PermissionsPage({ sessions }: { sessions: boolean }) {
  const result = securityApi.useMatrixQuery();
  return (
    <div className="au-roles">
      <div className="ds-row">
        <h2>Permissions applicatives</h2>
        <Button
          aria-label="Actualiser les permissions"
          disabled={result.isFetching}
          onClick={() => result.refetch()}
        >
          <RefreshCw />
        </Button>
      </div>
      <div className="ds-note">
        <b>Matrice en lecture seule</b>
        <small>Les droits opérationnels sont contrôlés par le serveur.</small>
      </div>
      {result.error ? (
        <p role="alert">{message(result.error)}</p>
      ) : result.currentData ? (
        <Card className="ds-table">
          <h3>Rôles et droits métier de référence</h3>
          <PermissionsTable data={result.currentData} />
        </Card>
      ) : (
        <p role="status">Chargement des permissions…</p>
      )}
      <div className="ds-note warning">
        <b>Autorisations du compte connecté</b>
        <small>
          Les profils indiquent les droits de référence. La colonne « Mes droits
          » affiche les autorisations de votre compte administrateur.
        </small>
      </div>
      {sessions && (
        <Button asChild>
          <a href="#/sessions" className="au-primary">
            Sécurité des sessions <ArrowRight />
          </a>
        </Button>
      )}
    </div>
  );
}
