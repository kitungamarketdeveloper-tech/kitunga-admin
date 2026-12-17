import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Transactions et rapprochement", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const load = (name) => vite.ssrLoadModule("/src/" + name + ".ts");
  const { sample, statement } = await load("features/transactions/model/demo");
  const { movements, compare } = await load(
    "features/transactions/model/movements",
  );
  const { resolveRoute, allowed } = await load("app/navigation/routes");
  const { demoOrders } = await load("shared/orders/demo");
  const day = "2026-12-17",
    { rows } = sample(day);
  await t.test("Permissions et liens directs valides uniquement", () => {
    assert.equal(
      allowed("transactions", () => false),
      false,
    );
    assert.equal(
      allowed("transactions", (key) => key === "disbursements.read"),
      true,
    );
    for (const suffix of [
      "RT-1026-084",
      "RF-04810",
      "rapprochements",
      "rapprochements/RT-1026-083",
      "rapprochements/RF-04810",
    ])
      assert.equal(
        resolveRoute("#/transactions/" + suffix)?.[0],
        "transactions",
      );
    assert.equal(resolveRoute("#/transactions/rapprochements/x"), undefined);
  });
  await t.test("Les filtres se combinent et préservent les références", () => {
    assert.equal(movements(rows, day, "payout", "", "", "").length, 3);
    assert.deepEqual(movements(rows, day, "pending", "mama", "pending", "1"), [
      rows[1],
    ]);
    assert.deepEqual(movements(rows, day, "failed", "rt-1026-082", "", ""), [
      rows[2],
    ]);
    assert.deepEqual(movements(rows, day, "refund", "josue", "", "7"), [
      rows[3],
    ]);
    assert.equal(movements(rows, day, "refund", "", "", "1").length, 0);
    const source = demoOrders(day).find(
      (o) => o.reference === rows[3].reference.replace("RF-", "KT"),
    );
    assert.equal(source.buyer, rows[3].beneficiary);
    assert.equal(source.amount, rows[3].amount);
  });
  await t.test(
    "Le rapprochement ne change ni les fonds ni le statut interne",
    () => {
      const snapshot = structuredClone(rows);
      assert.equal(compare(rows[0], statement).label, "Concordance");
      assert.equal(compare(rows[1], statement).label, "Écart à examiner");
      assert.equal(compare(rows[1], statement).receipt.status, "paid");
      assert.equal(rows[1].status, "pending");
      assert.deepEqual(rows, snapshot);
    },
  );
  await t.test(
    "Une référence ambiguë, manquante ou non vérifiée ne confirme rien",
    () => {
      const r = statement[0];
      for (const receipts of [
        [],
        [r, r],
        [{ ...r, external: "" }],
        [{ ...r, verified: false }],
        [r, { ...r, reference: "OTHER" }],
        [r, { ...r, reference: "OTHER", external: " " + r.external + " " }],
      ])
        assert.equal(compare(rows[0], receipts).tone, "waiting");
    },
  );
  await t.test("Chaque dimension financière est contrôlée séparément", () => {
    for (const change of [
      { amount: 5001 },
      { currency: "CDF" },
      { network: "Autre" },
      { beneficiary: "Autre" },
      { status: "failed" },
    ])
      assert.equal(
        compare(rows[0], [{ ...statement[0], ...change }]).tone,
        "failed",
      );
  });
});
