import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { Input } from "../../../shared/ui/input";
import { NativeSelect } from "../../../shared/ui/native-select";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
import { AlertTable } from "../components/AlertTable";
import { filter, metrics, priorities, type Incident } from "../model/incidents";
export function AlertsPage({ rows, day }: { rows: Incident[]; day: string }) {
  const [q, query] = useState(""),
    [priority, select] = useState(""),
    [period, range] = useState(""),
    [tab, choose] = useState("");
  const m = metrics(rows),
    visible = filter(rows, day, q, priority, period, tab);
  return (
    <div className="ds-register al-list">
      <FinanceMetrics
        items={[
          ["Alertes à traiter", m.open, m.critical + " à traiter en priorité"],
          [
            "Sécurité OTP",
            m.otp,
            m.otp ? "Livraison suspendue" : "Aucune alerte OTP ouverte",
          ],
          [
            "Réseaux Mobile Money",
            m.networks,
            "Incidents de paiement et de réseau",
          ],
        ]}
      />
      <div className="ds-note warning">
        <div>
          <b>
            {m.otp
              ? "Prioriser l’incident OTP et vérifier les anomalies de paiement"
              : "Vérifier les incidents avant toute intervention"}
          </b>
          <small>
            Les fonds restent protégés. Une alerte ne déclenche ni déblocage, ni
            remboursement, ni nouvelle tentative de payout.
          </small>
        </div>
      </div>
      <div className="ds-row">
        <div>
          <h2>Incidents et signaux opérationnels</h2>
          <small aria-live="polite">
            {visible.length} alerte{visible.length !== 1 ? "s" : ""} sur{" "}
            {rows.length} · {m.open} à traiter
          </small>
        </div>
        <Button asChild>
          <a href="#/alertes/reseaux">
            Surveillance des réseaux <ArrowRight />
          </a>
        </Button>
      </div>
      <Card className="ds-filters">
        <div>
          <Search size={18} />
          <Input
            type="search"
            aria-label="Rechercher une alerte"
            placeholder="Référence, incident ou équipe…"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        </div>
        <NativeSelect
          aria-label="Priorité"
          value={priority}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">Priorité</option>
          {priorities.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Date de réception"
          value={period}
          onChange={(e) => range(e.target.value)}
        >
          <option value="">Date de réception</option>
          <option value="1">Aujourd’hui</option>
          <option value="7">7 derniers jours</option>
          <option value="30">30 derniers jours</option>
        </NativeSelect>
      </Card>
      <div className="ds-chips">
        {[
          ["", "Toutes"],
          ["critical", "Critiques"],
          ["networks", "Paiements & réseaux"],
          ["producers", "Producteurs"],
          ["closed", "Clôturées"],
        ].map(([v, label]) => (
          <Button key={v} aria-pressed={tab === v} onClick={() => choose(v)}>
            {label}
          </Button>
        ))}
      </div>
      <AlertTable
        key={JSON.stringify([q, priority, period, tab])}
        rows={visible}
      />
      <a href="#/alertes/journal">Consulter le journal de traitement</a>
    </div>
  );
}
