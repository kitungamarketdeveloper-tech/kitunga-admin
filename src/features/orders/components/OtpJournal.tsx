import { Card } from "../../../shared/ui/card";
import { DataTable } from "../../../shared/ui/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import type { demoDetail } from "../model/demoDetail";
type Attempts = ReturnType<typeof demoDetail>["attempts"];
const columns: ColumnDef<Attempts[number]>[] = [
  { header: "Horodatage", accessorKey: "at" },
  { header: "Acteur", accessorKey: "actor" },
  { header: "Événement", accessorKey: "event" },
  { header: "Résultat", accessorKey: "result" },
  { header: "Essais restants", accessorKey: "remaining" },
];
export function OtpJournal({
  attempts,
  date,
}: {
  attempts: Attempts;
  date: string;
}) {
  return (
    <Card className="journal">
      <h2>Journal OTP · Accès restreint</h2>
      <small>Événements de contrôle, sans divulgation du code</small>
      <DataTable
        caption="Journal OTP"
        columns={columns}
        data={attempts.map((item) => ({ ...item, at: date + " · " + item.at }))}
        empty="Aucune tentative enregistrée."
      />
    </Card>
  );
}
