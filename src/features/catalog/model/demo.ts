import type { CatalogData } from "./catalog";
export function sample(): CatalogData {
  return {
    categories: [
      {
        id: "veg",
        name: "Légumes",
        count: 412,
        units: ["kg", "botte", "sac"],
        active: true,
      },
      {
        id: "fish",
        name: "Poissons",
        count: 96,
        units: ["kg", "caisse"],
        active: true,
      },
      {
        id: "meat",
        name: "Viandes",
        count: 74,
        units: ["kg", "pièce"],
        active: true,
      },
      { id: "eggs", name: "Œufs", count: 58, units: ["plateau"], active: true },
      {
        id: "fruit",
        name: "Fruits",
        count: 82,
        units: ["kg", "caisse", "pièce"],
        active: true,
      },
      {
        id: "spice",
        name: "Épices",
        count: 19,
        units: ["kg", "sachet"],
        active: false,
      },
    ],
    products: [
      {
        id: "tomates",
        name: "Tomates fraîches",
        category: "veg",
        stock: 48,
        unit: "kg",
        price: 2.5,
      },
      {
        id: "poulet",
        name: "Poulet fermier",
        category: "meat",
        stock: 12,
        unit: "pièce",
        price: 12.5,
      },
      {
        id: "oeufs",
        name: "Œufs de ferme",
        category: "eggs",
        stock: 0,
        unit: "plateau",
        price: 5.5,
      },
    ],
  };
}
