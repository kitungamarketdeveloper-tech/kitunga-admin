import { useState } from "react";
import { Card } from "../../../shared/ui/card";
import { Button } from "../../../shared/ui/button";
import { NativeSelect } from "../../../shared/ui/native-select";
import { DataTable } from "../../../shared/ui/data-table";
import { Pagination } from "../../../shared/ui/pagination";
import { SearchBox, Chips, StockBadge } from "../components/Controls";
import {
  filterProducts,
  stock,
  price,
  type CatalogData,
} from "../model/catalog";
export function ProductsPage({ data }: { data: CatalogData }) {
  const [q, search] = useState(""),
    [status, filter] = useState(""),
    [current, go] = useState(1);
  const rows = filterProducts(data.products, q, status);
  const total = Math.max(1, Math.ceil(rows.length / 10)),
    page = Math.min(current, total);
  function select(v: string) {
    filter(v);
    go(1);
  }
  return (
    <div className="cat-products">
      <h2>Produits du catalogue</h2>
      <p>
        {rows.length} produit{rows.length !== 1 ? "s" : ""}
      </p>
      <div className="cat-filter">
        <SearchBox
          value={q}
          change={(v) => {
            search(v);
            go(1);
          }}
          placeholder="Rechercher un produit…"
        />
        <NativeSelect
          aria-label="Disponibilité"
          value={status}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">Toutes disponibilités</option>
          <option value="available">En stock</option>
          <option value="empty">En rupture</option>
        </NativeSelect>
      </div>
      <Chips
        value={status}
        change={select}
        options={[
          ["", "Tous les produits"],
          ["empty", "En rupture"],
        ]}
      />
      <Card className="cat-table">
        <h3>Produits</h3>
        <DataTable
          caption="Produits"
          empty="Aucun produit trouvé."
          data={rows.slice((page - 1) * 10, page * 10)}
          columns={[
            { header: "Produit", accessorKey: "name" },
            {
              header: "Catégorie",
              cell: ({ row }) =>
                data.categories.find((c) => c.id === row.original.category)
                  ?.name || "—",
            },
            { header: "Stock", cell: ({ row }) => stock(row.original) },
            { header: "Prix source", cell: ({ row }) => price(row.original) },
            {
              header: "État stock",
              cell: ({ row }) => <StockBadge qty={row.original.stock} />,
            },
            {
              header: "Actions",
              cell: ({ row }) => (
                <Button asChild>
                  <a href={"#/catalogue/produits/" + row.original.id}>Voir</a>
                </Button>
              ),
            },
          ]}
        />
        <div className="cat-row">
          {rows.length} produit(s) · Page {page} / {total}
          <Pagination page={page} total={total} onChange={go} alwaysVisible />
        </div>
      </Card>
      <small>Catalogue des produits et de leurs unités.</small>
    </div>
  );
}
