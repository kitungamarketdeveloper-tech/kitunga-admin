import {
  states,
  revokeMode,
  type Registry,
  type Rights,
  type SessionRow,
} from "../model/types";
import { Button } from "../../../shared/ui/button";
import { DataTable } from "../../../shared/ui/data-table";
import { stamp } from "../model/audit";
export function SessionList({
  data,
  rights,
  select,
}: {
  data: Registry;
  rights: Rights;
  select: (r: SessionRow) => void;
}) {
  return (
    <DataTable
      caption="Journal des connexions et sessions"
      data={data.items}
      empty={
        <div className="au-empty">
          <h3>Aucune session pour cette sélection</h3>
          <small>
            Seules les sessions transmises par le serveur sont affichées.
          </small>
        </div>
      }
      columns={[
        {
          header: "Utilisateur",
          cell: ({ row: { original: r } }) => (
            <div>
              <b>{r.currentAdminName || r.userId}</b>
              {r.current && <small>Session actuelle</small>}
              {!r.accountActive && <small>Compte suspendu</small>}
            </div>
          ),
        },
        {
          header: "Appareil / origine",
          cell: ({ row: { original: r } }) => (
            <details>
              <summary>{r.originIp || "Origine inconnue"}</summary>
              {r.userAgent || "Appareil inconnu"}
            </details>
          ),
        },
        {
          header: "Début",
          cell: ({ row }) => stamp(row.original.createdAt, true),
        },
        {
          header: "Dernière activité",
          cell: ({ row }) => stamp(row.original.lastSeenAt, true),
        },
        {
          header: "État",
          cell: ({ row: { original: r } }) => (
            <span className={"au-badge " + r.status}>{states[r.status]}</span>
          ),
        },
        {
          header: "Action",
          cell: ({ row: { original: r } }) =>
            revokeMode(r, rights) ? (
              <Button onClick={() => select(r)}>Révoquer</Button>
            ) : (
              "—"
            ),
        },
      ]}
    />
  );
}
