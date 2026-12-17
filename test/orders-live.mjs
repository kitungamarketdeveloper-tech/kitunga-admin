import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Contrat réel des commandes groupées", async t => {
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true } });
  t.after(() => vite.close());
  const { findCheckout, queryParams, formatAmount } = await vite.ssrLoadModule("/src/features/orders/model/live.ts");
  const { orderReference } = await vite.ssrLoadModule("/src/app/navigation/routes.ts");
  const rows = [{ id: "one", reference: "KTC00000001", orders: [{ reference: "KT00000002" }] }];
  assert.equal(findCheckout(rows, "KT00000002").id, "one");
  assert.equal(findCheckout(rows, "KTC00000001").id, "one");
  assert.equal(findCheckout(rows, "KT000"), undefined);
  assert.equal(orderReference("#/commandes/KTC00000001"), "KTC00000001");
  assert.deepEqual(queryParams(2, "PAID_ESCROW", " #KT00000002 "), { page: 2, limit: 20, status: "PAID_ESCROW", reference: "KT00000002" });
  assert.equal(formatAmount(null, "USD"), "Non établi");
  assert.equal(formatAmount("123", "CDF"), "1,23 CDF");
});
