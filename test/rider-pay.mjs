import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Rémunérations Rider", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const load = (name) => vite.ssrLoadModule("/src/" + name + ".ts");
  const { allowed, resolveRoute } = await load("app/navigation/routes");
  const { demoOrders } = await load("shared/orders/demo");
  const { evaluate, filterRows } = await load(
    "features/rider-pay/model/eligibility",
  );
  const { hasMission } = await load("shared/orders/mission");
  const { assign, candidates, eligible } = await load(
    "features/missions/model/dispatch",
  );
  const { fleet } = await load("features/missions/model/fleet");
  const { parseAmount, validRate, currentRate, riderPay, initial } = await load(
    "shared/rider-pay/policy",
  );
  const { endSession, expireSession } = await load("shared/session/session");
  const day = "2026-12-17",
    orders = demoOrders(day);
  const delivered = orders.find((o) => o.reference === "KT04819");
  const rate = { amount: 250, currency: "USD", effective: day };
  const full = {
    ...delivered,
    mission: {
      ...delivered.mission,
      rate,
      handoverProof: "OTP",
      incidentCleared: true,
    },
  };
  const actor = "Admin",
    at = day + "T10:00:00Z";
  await t.test("Navigation et permission de lecture", () => {
    assert.equal(
      allowed("remunerations", () => false),
      false,
    );
    assert.equal(
      allowed("remunerations", (p) => p === "rider.pay.read"),
      true,
    );
    for (const path of [
      "KT04819",
      "KT04819/controle",
      "KT04819/politique",
      "droits",
      "politique",
    ])
      assert.equal(
        resolveRoute("#/remunerations/" + path)?.[0],
        "remunerations",
      );
    assert.equal(resolveRoute("#/remunerations/KT04819/payer"), undefined);
  });
  await t.test("Recherche, état et date de remise", () => {
    const rows = orders.filter(hasMission).map((o) => evaluate(o, []));
    assert.equal(filterRows(rows, "david", "complete", "1", day).length, 1);
    assert.equal(filterRows(rows, "#KT04819", "blocked", "", day).length, 0);
    assert.equal(filterRows(rows, "", "", "7", day).length, 1);
  });
  await t.test("Forfait positif en unités mineures et date valide", () => {
    assert.equal(parseAmount("2,50"), 250);
    assert.equal(parseAmount("12.3"), 1230);
    for (const value of ["0", "-1", "1e3", "3.001", "99999999999999999"])
      assert.equal(parseAmount(value), 0);
    assert.equal(validRate({ ...rate, effective: "2026-02-30" }), false);
    assert.equal(validRate({ ...rate, currency: "EUR" }), false);
  });
  await t.test(
    "Forfait figé lors de la nouvelle affectation même pour une ancienne commande",
    () => {
      const schedule = (state, change) =>
        riderPay.reducer(
          state,
          riderPay.actions.schedule({
            day,
            change: { ...rate, actor, at, ...change },
          }),
        );
      let s = schedule(initial, { effective: "2026-12-16" });
      assert.equal(s.rates.length, 0);
      s = schedule(s, {});
      s = schedule(s, { amount: 950 });
      assert.equal(s.rates.length, 1);
      const local = demoOrders(day);
      const order = local.find(
        (o) => eligible(o) && o.day < day && candidates(o, local, fleet).length,
      );
      const rider = candidates(order, local, fleet)[0];
      assert.ok(
        assign(
          local,
          fleet,
          { reference: order.reference, riderId: rider.id },
          currentRate(s.rates, day),
          day,
        ),
      );
      s = schedule(s, {
        amount: 4000,
        currency: "CDF",
        effective: "2026-12-18",
      });
      assert.equal(currentRate(s.rates, "2026-12-18").amount, 4000);
      assert.equal(evaluate(order, []).applicable.amount, 250);
      assert.equal(evaluate(delivered, []).applicable, undefined);
    },
  );
  await t.test(
    "Preuve, absence de litige, livraison et tarif obligatoires",
    () => {
      for (const patch of [
        { status: "transit" },
        { status: "blocked" },
        { rate: undefined },
        { rate: { ...rate, effective: "2026-12-18" } },
        { handoverProof: " " },
        { incidentCleared: false },
        { deliveredOn: undefined },
      ])
        assert.equal(
          evaluate({ ...full, mission: { ...full.mission, ...patch } }, [])
            .eligible,
          false,
        );
      assert.equal(
        evaluate({ ...full, reference: "KT04821" }, []).eligible,
        false,
      );
      assert.equal(evaluate({ ...full, state: "dispute" }, []).eligible, false);
      assert.equal(evaluate(delivered, []).status, "À vérifier");
    },
  );
  await t.test(
    "Validation unique sans transfert et effacement à la déconnexion",
    () => {
      assert.equal(evaluate(full, []).status, "Éligible");
      const event = riderPay.actions.approve({
        day,
        reference: full.reference,
        riderId: full.mission.riderId,
        actor,
        at,
        rate,
      });
      const state = riderPay.reducer(riderPay.reducer(initial, event), event);
      assert.equal(state.approvals.length, 1);
      assert.equal(evaluate(full, state.approvals).status, "À payer");
      assert.equal(
        evaluate(
          { ...full, mission: { ...full.mission, riderId: "R2" } },
          state.approvals,
        ).status,
        "Éligible",
      );
      for (const action of [endSession(""), expireSession()])
        assert.deepEqual(riderPay.reducer(state, action), initial);
    },
  );
});
