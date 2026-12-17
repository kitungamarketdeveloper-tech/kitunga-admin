import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("Agrégats réels et devises du dashboard", async t => {
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true } });
  t.after(() => vite.close());
  const { formatAmount, countOrders, activitySeries } = await vite.ssrLoadModule("/src/features/dashboard/model/snapshot.ts");
  assert.equal(countOrders(null), null);
  assert.equal(countOrders([{ day: "2026-12-17", orders: 0 }]), 0);
  const rows = [{ day: "2026-12-16", orders: 2 }, { day: "2026-12-17", orders: 5 }];
  assert.equal(countOrders(rows), 7);
  assert.deepEqual(activitySeries(rows), [{ label: "16/12", count: 2 }, { label: "17/12", count: 5 }]);
  assert.equal(formatAmount("123", "USD"), "1,23 USD");
  assert.equal(formatAmount("123", "CDF"), "1,23 CDF");
  assert.equal(formatAmount("900719925474099312", "USD").replace(/\s/g, ""), "9007199254740993,12USD");
});
