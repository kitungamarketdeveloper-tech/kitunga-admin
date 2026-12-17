import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Litiges", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const load = (name) => vite.ssrLoadModule("/src/" + name + ".ts");
  const { cases, search, total } = await load("features/disputes/model/cases");
  const { demoOrders } = await load("shared/orders/demo");
  const { drafts } = await load("shared/disputes/drafts");
  const { expireSession, endSession } = await load("shared/session/session");
  const { resolveRoute, allowed } = await load("app/navigation/routes");
  const day = "2026-12-17",
    orders = demoOrders(day),
    rows = cases(orders);
  await t.test("Les montants et acteurs proviennent des commandes", () => {
    assert.equal(rows.length, 3);
    assert.equal(total(rows), 15800);
    assert.equal(total(cases([])), 0);
    for (const f of rows)
      assert.equal(
        f.order,
        orders.find((o) => o.reference === f.order.reference),
      );
  });
  await t.test("Filtres combinés et période", () => {
    assert.equal(search(rows, day, "epuises", "blocked", "1").length, 1);
    assert.equal(search(rows, day, "#kt04821", "open", "7").length, 1);
    assert.equal(search(rows, "2026-12-18", "", "", "1").length, 0);
  });
  await t.test("Droits de lecture et navigation par référence", () => {
    assert.equal(
      allowed("litiges", () => false),
      false,
    );
    assert.equal(
      allowed("litiges", (p) => p === "disputes.read"),
      true,
    );
    for (const suffix of ["fonds", "journal", "KT04821", "KT04818?from=fonds"])
      assert.equal(resolveRoute("#/litiges/" + suffix)?.[0], "litiges");
    assert.equal(resolveRoute("#/litiges/autre"), undefined);
  });
  await t.test(
    "Un seul brouillon motivé par dossier, sans mouvement de fonds",
    () => {
      const before = structuredClone(orders);
      const d = {
        day,
        reference: "KT04821",
        amount: 2000,
        actor: "Agent",
        at: new Date().toISOString(),
        reason: "  Motif  ",
        kind: "refund",
      };
      const save = (data, change) =>
        drafts.reducer(data, drafts.actions.prepare({ ...d, ...change }));
      for (const change of [
        { reason: "  " },
        { amount: 0 },
        { amount: -1 },
        { reason: "x".repeat(1001) },
      ])
        assert.deepEqual(save([], change), []);
      const data = save([], {});
      assert.equal(data[0].reason, "Motif");
      assert.deepEqual(save(data, { kind: "release" }), data);
      assert.deepEqual(orders, before);
      for (const action of [expireSession(), endSession()])
        assert.deepEqual(drafts.reducer(data, action), []);
    },
  );
});
