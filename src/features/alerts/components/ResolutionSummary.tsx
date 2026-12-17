import { Card } from "../../../shared/ui/card";
import { timestamp, type Incident } from "../model/incidents";
export function ResolutionSummary({ item }: { item: Incident }) {
  const r = item.resolution;
  if (!r) return null;
  return (
    <Card className="al-evidence">
      <h3>Résolution documentée</h3>
      <small>
        {r.actor} · {timestamp(r.at)} · {item.team}
      </small>
      <dl>
        {[
          ["Preuve de résolution", r.proof],
          ["Conséquences", r.impact],
          ["Motif de clôture", r.reason],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
