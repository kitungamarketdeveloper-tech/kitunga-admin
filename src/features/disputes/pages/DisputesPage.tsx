import { useState } from "react";
import { ArrowRight, TriangleAlert, Search } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { Input } from "../../../shared/ui/input";
import { NativeSelect } from "../../../shared/ui/native-select";
import { money } from "../../../shared/orders/orders";
import { search, total, type FileRow } from "../model/cases";
import { CaseTable } from "../components/CaseTable";
import { Metrics } from "../components/Metrics";
export function DisputesPage({
  rows,
  day,
  can,
}: {
  rows: FileRow[];
  day: string;
  can: (p: string) => boolean;
}) {
  const [q, query] = useState(""),
    [state, filter] = useState(""),
    [period, range] = useState("");
  const result = search(rows, day, q, state, period);
  const states = [
    ["", "Tous"],
    ["open", "En litige"],
    ["blocked", "Bloqués"],
  ];
  return (
    <div className="ds-register">
      <Metrics
        items={[
          ["Dossiers ouverts", rows.length, "Signalements à examiner"],
          [
            "Montant retenu",
            money(total(rows)),
            "Séquestre · " + rows.length + " dossiers",
          ],
          ["Audit des décisions", "Requis", "Motif + preuves + autorisation"],
        ]}
      />
      <div className="ds-note warning">
        <TriangleAlert />
        <div>
          <b>Chaque décision doit être vérifiée et auditée</b>
          <small>
            Réunir les preuves, consulter les parties et documenter le motif
            avant toute action sur la livraison ou les fonds.
          </small>
        </div>
      </div>
      <div className="ds-row">
        <div>
          <h2>Dossiers de litige</h2>
          <small>
            {result.length} dossier{result.length !== 1 ? "s" : ""} · montants
            retenus, non décaissés
          </small>
        </div>
        {can("escrow.read") && (
          <Button asChild>
            <a href="#/litiges/fonds">
              Voir les fonds retenus <ArrowRight />
            </a>
          </Button>
        )}
      </div>
      <Card className="ds-filters">
        <div>
          <Search size={18} />
          <Input
            aria-label="Rechercher un dossier"
            type="search"
            placeholder="Commande ou signalement…"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        </div>
        <NativeSelect
          aria-label="État du dossier"
          value={state}
          onChange={(e) => filter(e.target.value)}
        >
          {states.map(([v, l]) => (
            <option key={v} value={v}>
              {v ? l : "État du dossier"}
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
        {states.map(([v, l]) => (
          <Button key={v} aria-pressed={state === v} onClick={() => filter(v)}>
            {l}
          </Button>
        ))}
      </div>
      <CaseTable
        key={JSON.stringify([q, state, period])}
        rows={result}
        readOrder={can("orders.read")}
      />
    </div>
  );
}
