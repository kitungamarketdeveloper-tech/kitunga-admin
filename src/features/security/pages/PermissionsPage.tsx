import { RefreshCw } from "lucide-react";
import { securityApi } from "../api/securityApi";
import { message } from "../../../shared/api/errors";
import { PermissionsTable } from "../components/PermissionsTable";
export function PermissionsPage() {
  const result = securityApi.useMatrixQuery();
  return (
    <>
      <div className="row">
        <h2>Permissions applicatives</h2>{" "}
        <button
          aria-label="Actualiser"
          disabled={result.isFetching}
          onClick={() => result.refetch()}
        >
          <RefreshCw />
        </button>
      </div>
      {result.currentData ? (
        <PermissionsTable data={result.currentData} />
      ) : result.error ? (
        <p role="alert">{message(result.error)}</p>
      ) : (
        <p role="status">Chargement…</p>
      )}
    </>
  );
}
