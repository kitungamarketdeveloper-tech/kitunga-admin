import { Card } from "../../../shared/ui/card";
import { DataTable } from "../../../shared/ui/data-table";
import { units, type Category } from "../model/catalog";
export function UnitsPage({ categories }: { categories: Category[] }) {
  const rows = units.map((unit) => ({
    unit,
    names: categories.filter((c) => c.units.includes(unit)).map((c) => c.name),
  }));
  return (
    <Card className="cat-table">
      <h3>Unités autorisées</h3>
      <DataTable
        caption="Unités autorisées"
        empty="Aucune unité."
        data={rows}
        columns={[
          { header: "Unité", accessorKey: "unit" },
          {
            header: "Catégories",
            accessorKey: "names",
            cell: ({ row }) =>
              row.original.names.join(", ") || "Aucune catégorie",
          },
          { header: "Total", cell: ({ row }) => row.original.names.length },
        ]}
      />
    </Card>
  );
}
