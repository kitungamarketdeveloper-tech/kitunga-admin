import { Card } from "../../../shared/ui/card";
export function Activity({
  series,
  total,
}: {
  series: { label: string; count: number }[];
  total: number;
}) {
  const peak = Math.max(1, ...series.map((point) => point.count));
  return (
    <Card>
      <h3>Activité des commandes</h3>
      <small>
        {total
          ? total + " commande" + (total > 1 ? "s" : "") + " sur la période"
          : "Visualisation des commandes par période"}
      </small>
      {total ? (
        <div className="activity" role="list" aria-label="Nombre de commandes">
          {series.map(({ label, count }, index) => (
            <div
              key={label}
              role="listitem"
              aria-label={label + " · " + count}
              title={label + " · " + count}
              className="bucket"
            >
              <div style={{ height: (count / peak) * 78 + "%" }}>
                <b>{count}</b>
              </div>
              <span>
                {series.length < 10 || index % 6 === 0 || index === 29
                  ? label
                  : ""}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="chart-empty">
          <span>Aucune donnée à afficher pour cette période</span>
        </div>
      )}
      {!total && (
        <small>
          Les métriques seront affichées après connexion aux services.
        </small>
      )}
    </Card>
  );
}
