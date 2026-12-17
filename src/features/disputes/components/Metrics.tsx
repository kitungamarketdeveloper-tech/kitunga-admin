import { Card } from "../../../shared/ui/card";
export function Metrics({
  items,
}: {
  items: [string, string | number, string?][];
}) {
  return (
    <div className="ds-metrics">
      {items.map(([label, value, hint]) => (
        <Card key={label}>
          <small>{label}</small>
          <strong className={String(value).length > 14 ? "long" : ""}>
            {value}
          </strong>
          {hint && <small>{hint}</small>}
        </Card>
      ))}
    </div>
  );
}
