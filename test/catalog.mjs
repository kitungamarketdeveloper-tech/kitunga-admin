import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Catalogue", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const load = (name) => vite.ssrLoadModule("/src/" + name + ".ts");
  const { save, validate, filterProducts } = await load(
    "features/catalog/model/catalog",
  );
  const { sample } = await load("features/catalog/model/demo");
  const { resolveRoute, allowed } = await load("app/navigation/routes");
  await t.test("Routes du catalogue et contrôle de lecture", () => {
    for (const path of [
      "catalogue",
      "catalogue/unites",
      "catalogue/produits",
      "catalogue/produits/tomates",
    ])
      assert.equal(resolveRoute("#/" + path)?.[0], "catalogue");
    assert.equal(resolveRoute("#/catalogue/produits/a/b"), undefined);
    assert.equal(
      allowed("catalogue", (p) => p === "catalog.read"),
      true,
    );
    assert.equal(
      allowed("catalogue", () => false),
      false,
    );
  });
  await t.test("Noms uniques et unités obligatoires", () => {
    const data = sample(),
      c = data.categories[0];
    for (const name of [" LEGUMES ", "  œufs ", "OEufs", "   "])
      save(data, { ...c, id: "new", name });
    for (const units of [[], ["litre"], ["botte"]])
      assert.ok(validate({ ...c, units }, data));
    assert.equal(data.categories.length, 6);
  });
  await t.test("Visibilité et réutilisation de la même référence média", () => {
    const data = sample();
    for (const c of data.categories.slice(0, 2))
      save(data, { ...c, active: false, imageMediaId: "shared" });
    assert.equal(data.categories.filter((c) => !c.active).length, 3);
    assert.equal(
      data.categories.filter((c) => c.imageMediaId === "shared").length,
      2,
    );
  });
  await t.test("Recherche et disponibilités", () => {
    const { products } = sample();
    assert.equal(filterProducts(products, "fraiches", "available").length, 1);
    assert.equal(filterProducts(products, "oeufs", "empty").length, 1);
    assert.equal(filterProducts(products, "oeufs", "available").length, 0);
  });
});
