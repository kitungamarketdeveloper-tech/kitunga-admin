import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "../../../shared/ui/button";
import { Card } from "../../../shared/ui/card";
import { FinanceMetrics } from "../../../shared/ui/finance-metrics";
import { Priority } from "../components/Priority";
import { AssignmentDialog } from "../components/AssignmentDialog";
import { ResolutionSummary } from "../components/ResolutionSummary";
import {
  received,
  state,
  type Assignment,
  type Incident,
} from "../model/incidents";
export function AlertDetailsPage({
  item: i,
  save,
  linked,
}: {
  item: Incident;
  save?: (a: Assignment) => void;
  linked: boolean;
}) {
  const [open, toggle] = useState(false);
  const last = i.assignments[i.assignments.length - 1];
  return (
    <div className="al-detail">
      <div className="ds-row">
        <h2>{i.title}</h2>
        <Priority value={i.priority} />
      </div>
      <FinanceMetrics
        items={[
          ["Référence", i.reference],
          ["Équipe", i.team],
          ["Reçu à", received(i)],
        ]}
      />
      <div className="ds-grid">
        <Card>
          <h3>Faits observés & risque</h3>
          <b>{i.category}</b>
          <div
            className={
              "ds-note " + (i.priority === "Critique" ? "danger" : "warning")
            }
          >
            <b>Conséquence opérationnelle</b>
            <small>{i.risk}</small>
          </div>
          <div className="al-note">
            {last ? "Consigne de suivi · " + last.note : "Suivi non documenté."}
          </div>
        </Card>
        <Card>
          <h3>Responsabilité</h3>
          <dl>
            <dt>Équipe</dt>
            <dd>{i.team}</dd>
            <dt>Traitement</dt>
            <dd>{state(i)}</dd>
            <dt>Décision</dt>
            <dd>
              {i.resolution
                ? "Clôture confirmée"
                : last
                  ? "Affectée par " + last.actor
                  : "Non documentée"}
            </dd>
          </dl>
        </Card>
      </div>
      <Card className="al-proof">
        <h3>Preuves et vérifications nécessaires</h3>
        <p>{i.instructions}</p>
        <div className="ds-note">{i.rule}</div>
      </Card>
      <ResolutionSummary item={i} />
      <div className="al-buttons">
        {!i.resolution && save && (
          <Button className="primary" onClick={() => toggle(true)}>
            {last
              ? "Modifier l’affectation"
              : "Qualifier et affecter l’incident"}
            <ArrowRight />
          </Button>
        )}
        {linked && (
          <Button asChild>
            <a href={i.link}>
              Ouvrir le module lié <ArrowUpRight />
            </a>
          </Button>
        )}
      </div>
      {last && !i.resolution && save && (
        <Button asChild>
          <a
            href={"#/alertes/" + i.id + "/cloture"}
            className="al-wide al-primary"
          >
            Documenter la résolution <ArrowRight />
          </a>
        </Button>
      )}
      {last && (
        <a href="#/alertes/journal">Consulter le journal de traitement</a>
      )}
      {open && save && (
        <AssignmentDialog
          item={i}
          onCancel={() => toggle(false)}
          save={(a) => {
            save(a);
            toggle(false);
          }}
        />
      )}
    </div>
  );
}
