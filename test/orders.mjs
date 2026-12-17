import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Registre et détail des commandes", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const load = (path) => vite.ssrLoadModule("/src/" + path + ".ts");
  const { demoOrders } = await load("shared/orders/demo");
  const { initial, register } = await load("features/orders/model/register");
  const { demoDetail } = await load("features/orders/model/demoDetail");
  const { allowed, orderReference, resolveRoute } = await load(
    "app/navigation/routes",
  );
  const day = "2026-12-17";
  const orders = demoOrders(day);
  const select = (patch) => register(orders, day, { ...initial, ...patch });
  await t.test("Filtres, état vide et pagination", () => {
    assert.equal(select({}).count, 6);
    assert.equal(
      select({ state: "blocked", query: "grace", commune: "Ngaliema" }).rows[0]
        .reference,
      "KT04818",
    );
    assert.equal(select({ state: "blocked", commune: "Gombe" }).count, 0);
    assert.equal(select({ days: 30, page: 2 }).current, 2);
    assert.notEqual(
      select({ days: 30, page: 2 }).rows[0].reference,
      select({}).rows[0].reference,
    );
  });
  await t.test("Montants cohérents pour toutes les commandes", () => {
    for (const order of orders) {
      const { products, fee } = demoDetail(order);
      assert.equal(
        products.reduce((sum, line) => sum + line.price * line.quantity, fee),
        order.amount,
      );
      assert.ok(products.every((item) => item.price > 0));
    }
  });
  await t.test(
    "Remise bloquée après quatre échecs et journal sans code",
    () => {
      const detail = demoDetail(select({ state: "blocked" }).rows[0]);
      assert.equal(detail.failures, 4);
      assert.deepEqual(
        detail.attempts.map((item) => item.remaining),
        ["3", "2", "1", "0"],
      );
      for (const event of detail.attempts)
        assert.deepEqual(Object.keys(event).sort(), [
          "actor",
          "at",
          "event",
          "remaining",
          "result",
        ]);
      assert.equal(demoDetail(orders[0]).attempts[0].remaining, "3");
      assert.equal(demoDetail(orders[1]).attempts.length, 0);
    },
  );
  await t.test("Une livraison déclarée ne crée pas une preuve OTP", () => {
    const row = orders.find((o) => o.mission?.status === "complete");
    assert.equal(demoDetail(row).attempts.length, 0);
    const detail = demoDetail({
      ...row,
      mission: { ...row.mission, handoverProof: "preuve-test" },
    });
    assert.equal(detail.verified, true);
    assert.equal(detail.attempts.length, 1);
    assert.ok(!JSON.stringify(detail.attempts).includes("preuve-test"));
  });
  await t.test("Liens directs et permission de lecture", () => {
    assert.equal(resolveRoute("#/commandes/KT04821")[0], "commandes");
    assert.equal(orderReference("#/commandes/KT04821?from=accueil"), "KT04821");
    assert.equal(resolveRoute("#/commandes/bad"), undefined);
    assert.equal(
      allowed("commandes", (p) => p === "audit.read"),
      false,
    );
    assert.equal(
      allowed("commandes", (p) => p === "orders.read"),
      true,
    );
  });
});
