import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { Input } from "../../../shared/ui/input";
import { NativeSelect } from "../../../shared/ui/native-select";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
import { formatRate, type Rate } from "../../../shared/rider-pay/policy";
import { PayTable } from "../components/PayTable";
import { filterRows, type Row } from "../model/eligibility";
export function RiderPayPage({
  rows,
  day,
  rate,
  manage,
}: {
  rows: Row[];
  day: string;
  rate?: Rate;
  manage: boolean;
}) {
  const [q, query] = useState(""),
    [state, filter] = useState(""),
    [period, range] = useState("");
  const done = rows.filter((x) => x.checks[0].ok).length;
  const visible = filterRows(rows, q, state, period, day);
  const options = [
    ["", "Toutes"],
    ["complete", "Terminées"],
    ["ongoing", "En cours"],
    ["blocked", "Bloquées"],
  ];
  return (
    <div className="ds-register rp-list">
      <FinanceMetrics
        items={[
          [
            "Missions",
            rows.length,
            rows.length -
              done +
              " non terminées / " +
              done +
              " terminée" +
              (done === 1 ? "" : "s"),
          ],
          ["Livraisons terminées", done, "À contrôler avant rémunération"],
          [
            "Forfait par livraison",
            rate ? formatRate(rate) : "À définir",
            rate ? "Nouvelles affectations" : "Montant fixe non communiqué",
          ],
        ]}
      />
      <div className="ds-note warning">
        <div>
          <b>Rémunération indépendante du paiement de la commande</b>
          <small>
            Le forfait Rider est fixe par livraison. La mission terminée doit
            être vérifiée. L’administrateur confirme le règlement séparément.
          </small>
        </div>
      </div>
      <div className="ds-row">
        <div>
          <h2>Missions et droits potentiels</h2>
          <small>
            {visible.length} mission{visible.length === 1 ? "" : "s"} · Aucun
            règlement réel
          </small>
        </div>
        <Button asChild>
          <a className="rp-primary" href="#/remunerations/politique">
            {manage
              ? "Configurer le forfait fixe"
              : "Consulter le forfait fixe"}
            <ArrowRight />
          </a>
        </Button>
      </div>
      <Card className="ds-filters">
        <div>
          <Search size={18} />
          <Input
            type="search"
            placeholder="Rechercher une mission, un livreur…"
            aria-label="Rechercher une mission"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        </div>
        <NativeSelect
          aria-label="État mission"
          value={state}
          onChange={(e) => filter(e.target.value)}
        >
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {v ? l : "État mission"}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Date livraison"
          value={period}
          onChange={(e) => range(e.target.value)}
        >
          <option value="">Date livraison</option>
          <option value="1">Aujourd’hui</option>
          <option value="7">7 derniers jours</option>
          <option value="30">30 derniers jours</option>
        </NativeSelect>
      </Card>
      <div className="ds-chips">
        {options.map(([v, l]) => (
          <Button key={v} aria-pressed={state === v} onClick={() => filter(v)}>
            {l}
          </Button>
        ))}
      </div>
      <PayTable key={JSON.stringify([q, state, period])} rows={visible} />
      <a href="#/remunerations/droits">Voir la liste des droits à payer</a>
    </div>
  );
}
