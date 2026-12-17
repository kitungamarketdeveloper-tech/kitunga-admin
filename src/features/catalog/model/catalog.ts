import type { ComponentType } from "react";
export type Picker = ComponentType<{
  value?: string;
  onChange: (id?: string) => void;
}>;
export const units = [
  "kg",
  "botte",
  "sac",
  "caisse",
  "pièce",
  "plateau",
  "sachet",
] as const;
export type Unit = (typeof units)[number];
export type Category = {
  id: string;
  name: string;
  units: Unit[];
  active: boolean;
  count: number;
  imageMediaId?: string;
};
export type Product = {
  id: string;
  name: string;
  category: string;
  unit: Unit;
  stock: number;
  price: number;
};
export type CatalogData = { categories: Category[]; products: Product[] };
export const clean = (s: string) => s.trim().replace(/\s+/g, " ");
export const key = (s: string) =>
  clean(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("œ", "oe");
export function validate(c: Category, data: CatalogData) {
  if (!clean(c.name) || clean(c.name).length > 80)
    return "Renseignez un nom de 1 à 80 caractères.";
  if (data.categories.some((x) => x.id !== c.id && key(x.name) === key(c.name)))
    return "Ce nom de catégorie existe déjà.";
  if (!c.units.length || c.units.some((u) => !units.includes(u)))
    return "Sélectionnez au moins une unité autorisée.";
  const conflict = data.products.find(
    (p) => p.category === c.id && !c.units.includes(p.unit),
  );
  if (conflict)
    return (
      "L’unité « " +
      conflict.unit +
      " » est utilisée par " +
      conflict.name +
      "."
    );
}
export function save(data: CatalogData, c: Category) {
  if (validate(c, data)) return;
  const row = { ...c, name: clean(c.name) };
  const i = data.categories.findIndex((x) => x.id === c.id);
  if (i < 0) data.categories.unshift(row);
  else data.categories[i] = row;
}
export const price = (p: Product) =>
  p.price.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) +
  " $ / " +
  p.unit;
export const stock = (p: Product) =>
  p.stock + " " + p.unit + (p.stock > 1 && p.unit !== "kg" ? "s" : "");
export function filterProducts(products: Product[], q: string, status: string) {
  return products.filter(
    (p) =>
      key(p.name).includes(key(q)) &&
      (!status || status === (p.stock > 0 ? "available" : "empty")),
  );
}
