import { useState, useEffect } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Input } from "../../../shared/ui/input";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Card } from "../../../shared/ui/card";
import { DataTable } from "../../../shared/ui/data-table";
import { Pagination } from "../../../shared/ui/pagination";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
import { today } from "../../../shared/date/kinshasa";
import { message } from "../../../shared/api/errors";
import {
  actor,
  target,
  reason,
  stamp,
  filters,
  categories,
  describe,
} from "../model/audit";
import { securityApi } from "../api/securityApi";
import { Badge } from "../components/Badge";
export function AuditPage({
  roles,
  sessions,
}: {
  roles: boolean;
  sessions: boolean;
}) {
  const [q, search] = useState(""),
    [term, set] = useState(""),
    [period, range] = useState(30),
    [category, filter] = useState(""),
    [page, go] = useState(1);
  useEffect(() => {
    const t = setTimeout(() => {
      set(q.trim());
      go(1);
    }, 250);
    return () => clearTimeout(t);
  }, [q]);
  const short = q.trim().length === 1;
  const {
    currentData: data,
    error,
    refetch,
    isFetching,
  } = securityApi.useAuditQuery(
    filters(today(), period, term, category, page),
    { skip: short || q.trim() !== term },
  );
  const summary = data?.summary;
  const choose = (v: string) => {
    filter(v);
    go(1);
  };
  return (
    <div className="au-register">
      {summary && (
        <FinanceMetrics
          items={[
            [
              "Actions enregistrées",
              summary.total,
              "Sur la période sélectionnée",
            ],
            ["Administrateurs", summary.administrators, "Auteurs distincts"],
            [
              "Catégories d’actions",
              summary.categories,
              "Selon les filtres actifs",
            ],
          ]}
        />
      )}
      <div className="ds-note">
        <b>Le journal est consultatif</b>
        <small>
          Les événements sont en lecture seule. Les dates sont affichées à
          l’heure de Kinshasa.
        </small>
      </div>
      <div className="ds-row">
        <div>
          <h2>Historique des décisions</h2>
          <small>
            {summary
              ? summary.total + " événement(s)"
              : isFetching
                ? "Chargement…"
                : "Recherche"}
          </small>
        </div>
        {roles ? (
          <Button asChild>
            <a href="#/roles">
              Rôles et accès <ArrowRight />
            </a>
          </Button>
        ) : (
          sessions && (
            <Button asChild>
              <a href="#/sessions">
                Sécurité des sessions <ArrowRight />
              </a>
            </Button>
          )
        )}
      </div>
      <Card className="ds-filters">
        <div>
          <Search size={18} />
          <Input
            type="search"
            aria-label="Rechercher dans le journal"
            placeholder="Acteur, action ou cible…"
            maxLength={100}
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <NativeSelect
          aria-label="Type d’action"
          value={category}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Type d’action</option>
          {Object.entries(categories).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Date de l’action"
          value={period}
          onChange={(e) => {
            range(Number(e.target.value));
            go(1);
          }}
        >
          <option value={30}>30 derniers jours</option>
          <option value={1}>Aujourd’hui</option>
          <option value={7}>7 derniers jours</option>
          <option value={90}>90 derniers jours</option>
          <option value={366}>366 derniers jours</option>
        </NativeSelect>
      </Card>
      <div className="ds-chips">
        {[["", "Toutes"], ...Object.entries(categories)].map(([v, label]) => (
          <Button
            key={v}
            aria-pressed={category === v}
            onClick={() => choose(v)}
          >
            {label}
          </Button>
        ))}
      </div>
      {short ? (
        <p role="status">Saisissez au moins deux caractères.</p>
      ) : error ? (
        <p role="alert">
          {message(error)} <Button onClick={() => refetch()}>Réessayer</Button>
        </p>
      ) : !data ? (
        <p role="status">Chargement du journal…</p>
      ) : (
        <Card className="ds-table au-table">
          <h3>
            Journal d’audit <small>{data.summary.total} événements</small>
          </h3>
          <DataTable
            caption="Journal d’audit"
            data={data.items}
            empty="Aucun événement pour cette sélection."
            columns={[
              {
                header: "Date",
                cell: ({ row }) => stamp(row.original.createdAt),
              },
              {
                header: "Acteur",
                cell: ({ row }) => <b>{actor(row.original)}</b>,
              },
              {
                header: "Action",
                cell: ({ row }) => <div><b>{describe(row.original)}</b><small>{row.original.action}</small><Badge category={row.original.category} /></div>,
              },
              { header: "Cible", cell: ({ row }) => target(row.original) },
              {
                header: "Motif / détail",
                cell: ({ row }) => reason(row.original),
              },
              {
                header: "Détail",
                cell: ({ row }) => (
                  <Button asChild>
                    <a href={"#/audit/" + row.original.id}>Voir</a>
                  </Button>
                ),
              },
            ]}
          />
          <Pagination
            page={page}
            total={Math.ceil(data.summary.total / 20)}
            onChange={go}
          />
        </Card>
      )}
      {sessions && roles && <a href="#/sessions">Sécurité des sessions</a>}
    </div>
  );
}
