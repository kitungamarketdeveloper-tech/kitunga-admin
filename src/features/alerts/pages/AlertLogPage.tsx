import { Card } from "../../../shared/ui/card";
import { historyRows, timestamp, type Incident } from "../model/incidents";
export function AlertLogPage({ rows }: { rows: Incident[] }) {
  const events = historyRows(rows);
  return (
    <div className="al-log">
      <h2>Historique de la session</h2>
      {!events.length && <p>Aucune intervention enregistrée.</p>}
      {events.map((e) => (
        <Card key={e.id + e.at}>
          <h3>
            <a href={"#/alertes/" + e.id + "?from=journal"}>{e.title}</a> ·{" "}
            {e.action}
          </h3>
          <small>
            {e.actor} · {timestamp(e.at)}
          </small>
          <p>{e.detail}</p>
        </Card>
      ))}
    </div>
  );
}
