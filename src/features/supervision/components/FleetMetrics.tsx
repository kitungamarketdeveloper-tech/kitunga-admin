import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/ui/card";

export function FleetMetrics({ total, live }: { total: number; live: number }) {
  const metrics = [
    { label: "Courses sur cette page", value: total },
    { label: "GPS en direct", value: live },
    { label: "Sans signal récent", value: total - live },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {metrics.map(({ label, value }) => (
        <Card key={label} className="gap-2">
          <CardHeader><CardTitle>{label}</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold tabular-nums">{value}</CardContent>
        </Card>
      ))}
    </div>
  );
}
