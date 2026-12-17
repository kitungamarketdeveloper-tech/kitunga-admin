import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Tableau de bord et commandes simulées", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const { filterRows, inRange, today } = await vite.ssrLoadModule(
    "/src/shared/orders/orders.ts",
  );
  const { summary } = await vite.ssrLoadModule(
    "/src/features/dashboard/model/orders.ts",
  );
  const { demoOrders } = await vite.ssrLoadModule("/src/shared/orders/demo.ts");
  const day = "2027-01-01";
  const orders = demoOrders(day);
  await t.test("Changement de date à Kinshasa", () => {
    assert.equal(today(new Date("2026-12-31T23:01:00Z")), day);
    assert.equal(inRange(orders, day, 1).length, 6);
    assert.equal(
      new Set(orders.map((row) => row.reference)).size,
      orders.length,
    );
  });
  await t.test("Indicateurs et somme des barres", () => {
    const snapshot = summary(orders, day, 1);
    assert.equal(snapshot.held, 24400);
    assert.equal(snapshot.deliveries, 2);
    assert.equal(snapshot.disputes, 1);
    for (const days of [1, 7, 30]) {
      const stats = summary(orders, day, days);
      assert.equal(
        stats.activity.reduce((acc, point) => acc + point.count, 0),
        stats.count,
      );
    }
    assert.equal(summary([], day, 7).count, 0);
  });
  await t.test("Recherche et statut cumulés", () => {
    const rows = inRange(orders, day, 1);
    assert.equal(filterRows(rows, "gRace", "blocked")[0].reference, "KT04818");
    assert.equal(filterRows(rows, "#kt04821", "")[0].buyer, "Sarah Mbuyi");
    assert.equal(filterRows(rows, "grace", "complete").length, 0);
    assert.equal(filterRows(rows, "", "").length, 6);
  });
});
