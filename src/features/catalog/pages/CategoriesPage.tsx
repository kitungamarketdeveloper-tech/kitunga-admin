import { useState } from "react";
import { Plus } from "lucide-react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { NativeSelect } from "../../../shared/ui/native-select";
import { Switch } from "../../../shared/ui/switch";
import { DataTable } from "../../../shared/ui/data-table";
import { Chips, SearchBox } from "../components/Controls";
import { CategoryDialog } from "../components/CategoryDialog";
import {
  key,
  units,
  type Category,
  type CatalogData,
  type Picker,
} from "../model/catalog";
export function CategoriesPage({
  data,
  update,
  ImagePicker,
}: {
  data: CatalogData;
  update?: (c: Category) => void;
  ImagePicker: Picker;
}) {
  const [q, search] = useState(""),
    [status, filter] = useState(""),
    [unit, select] = useState(""),
    [draft, edit] = useState<Category>();
  const all = data.categories,
    active = all.filter((c) => c.active).length,
    hidden = all.filter((c) => !c.active);
  const rows = all.filter(
    (c) =>
      key(c.name).includes(key(q)) &&
      (!status || status === String(c.active)) &&
      (!unit || c.units.some((u) => u === unit)),
  );
  const options = [
    ["", "Toutes"],
    ["true", "Actives"],
    ["false", "Inactives"],
  ];
  return (
    <>
      <div className="cat-stats">
        {[
          ["Catégories source", all.length, "Référencées dans le client"],
          ["Actives", active, "Visibles sur le Market"],
          [
            "Inactives",
            hidden.length,
            hidden.length === 1
              ? hidden[0].name + " uniquement"
              : "Masquées sur le Market",
          ],
        ].map(([label, count, description]) => (
          <Card key={label}>
            {label}
            <div>
              <strong>{count}</strong>
              <small>{description}</small>
            </div>
          </Card>
        ))}
      </div>
      <div className="cat-row">
        <div>
          <h2>Catégories de produits</h2>
          <small>
            Référence · {all.length} familles · {active} actives ·{" "}
            {hidden.length} inactive{hidden.length !== 1 ? "s" : ""}
          </small>
        </div>
        {update && (
          <Button
            className="cat-add"
            onClick={() =>
              edit({
                id: crypto.randomUUID(),
                name: "",
                count: 0,
                units: [],
                active: true,
              })
            }
          >
            <Plus />
            Ajouter une catégorie
          </Button>
        )}
      </div>
      <Card className="cat-filter">
        <SearchBox
          value={q}
          change={search}
          placeholder="Rechercher une catégorie…"
        />
        <NativeSelect
          aria-label="Visibilité"
          value={status}
          onChange={(e) => filter(e.target.value)}
        >
          {options.map(([id, label]) => (
            <option key={id} value={id}>
              {id ? label : "Visibilité"}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Unité"
          value={unit}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">Unité</option>
          {units.map((u) => (
            <option key={u}>{u}</option>
          ))}
        </NativeSelect>
      </Card>
      <Chips options={options} value={status} change={filter} />
      <Card className="cat-table">
        <h3>
          Catégories de produits{" "}
          <small>
            {rows.length} catégorie{rows.length !== 1 ? "s" : ""}
          </small>
        </h3>
        <DataTable
          caption="Catégories de produits"
          data={rows}
          empty="Aucune catégorie trouvée."
          columns={[
            { header: "Catégorie", accessorKey: "name" },
            { header: "Produits", accessorKey: "count" },
            {
              header: "Unités",
              accessorKey: "units",
              cell: ({ row }) => row.original.units.join(", "),
            },
            {
              header: "Active",
              accessorKey: "active",
              cell: ({ row: { original: c } }) => (
                <span>
                  <Switch
                    aria-label={"Visibilité de " + c.name}
                    disabled={!update}
                    checked={c.active}
                    onCheckedChange={(active) => update?.({ ...c, active })}
                  />
                  {c.active ? "Active" : "Inactive"}
                </span>
              ),
            },
            {
              header: "Actions",
              cell: ({ row }) =>
                update ? (
                  <Button onClick={() => edit(row.original)}>Modifier</Button>
                ) : (
                  "Lecture seule"
                ),
            },
          ]}
        />
      </Card>
      <a href="#/mediatheque">Médiathèque</a>
      {draft && update && (
        <CategoryDialog
          initial={draft}
          data={data}
          ImagePicker={ImagePicker}
          close={() => edit(undefined)}
          submit={(c) => {
            update(c);
            edit(undefined);
            search("");
            filter("");
            select("");
          }}
        />
      )}
    </>
  );
}
