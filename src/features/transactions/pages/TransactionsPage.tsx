import { useState } from "react";
import { ArrowRight, CircleCheck, Search } from "lucide-react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Input } from "../../../shared/ui/input";
import { NativeSelect } from "../../../shared/ui/native-select";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
import { money } from "../../../shared/orders/orders";
import {
  movements,
  statuses,
  tabs,
  type Register,
  type Tab,
} from "../model/movements";
import { MovementTable } from "../components/MovementTable";
export function TransactionsPage({
  data,
  day,
  canReconcile,
}: {
  data: Register;
  day: string;
  canReconcile: boolean;
}) {
  const [q, query] = useState(""),
    [status, filter] = useState(""),
    [tab, select] = useState<Tab>("all"),
    [period, range] = useState("");
  const { summary: s, rows } = data;
  const paid = rows.find((m) => m.status === "paid");
  const visible = movements(rows, day, tab, q, status, period);
  const title =
    tab === "payout"
      ? "Versements producteurs"
      : tab === "all"
        ? "Transactions & payouts"
        : tabs[tab];
  return (
    <div className="ds-register tx-register">
      {s && (
        <FinanceMetrics
          items={[
            [
              "Fonds protégés",
              money(s.protected),
              s.orders + " commandes en séquestre",
            ],
            [
              "Versements du jour",
              money(s.paid),
              s.payouts + " retraits réussis",
            ],
            [
              "En attente réseau",
              money(s.pending),
              s.requests + " demandes en traitement",
            ],
          ]}
        />
      )}
      {paid && (
        <div className="ds-note tx-success">
          <CircleCheck size={20} />
          <div>
            <small>{paid.reference}</small>
            {money(paid.amount)} versés à {paid.beneficiary} via {paid.network}
            {paid.balance !== undefined &&
              " · solde disponible restant " + money(paid.balance)}
          </div>
        </div>
      )}
      <div className="ds-row">
        <div>
          <h2>Mouvements financiers</h2>
          <small aria-live="polite">
            {visible.length} {tab === "payout" ? "versement" : "mouvement"}
            {visible.length !== 1 ? "s" : ""} sur {rows.length} · Extrait de
            démonstration, indicateurs globaux
          </small>
        </div>
        {canReconcile && (
          <Button asChild>
            <a href="#/transactions/rapprochements">
              Voir les rapprochements <ArrowRight />
            </a>
          </Button>
        )}
      </div>
      <Card className="ds-filters">
        <div>
          <Search size={18} />
          <Input
            type="search"
            aria-label="Rechercher un mouvement"
            placeholder="Référence, bénéficiaire ou réseau…"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        </div>
        <NativeSelect
          aria-label="Résultat financier"
          value={status}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">Résultat financier</option>
          {Object.entries(statuses).map(([v, l]) => (
            <option value={v} key={v}>
              {l}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Période"
          value={period}
          onChange={(e) => range(e.target.value)}
        >
          <option value="">Période</option>
          <option value="1">Aujourd’hui</option>
          <option value="7">7 derniers jours</option>
          <option value="30">30 derniers jours</option>
        </NativeSelect>
      </Card>
      <div className="ds-chips">
        {(Object.keys(tabs) as Tab[]).map((k) => (
          <Button key={k} aria-pressed={tab === k} onClick={() => select(k)}>
            {tabs[k]}
          </Button>
        ))}
      </div>
      <MovementTable
        key={JSON.stringify([q, tab, status, period])}
        rows={visible}
        title={title}
      />
    </div>
  );
}
