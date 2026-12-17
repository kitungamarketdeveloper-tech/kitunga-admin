import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Missions et affectations simulées", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const load = (path) => vite.ssrLoadModule("/src/" + path + ".ts");
  const { demoOrders } = await load("shared/orders/demo");
  const { allowed, missionReference, resolveRoute } = await load(
    "app/navigation/routes",
  );
  const { assign, candidates, eligible, available } = await load(
    "features/missions/model/dispatch",
  );
  const { fleet } = await load("features/missions/model/fleet");
  const orders = demoOrders("2026-12-17");
  const [one, two] = orders.filter(eligible);
  const first = candidates(one, orders, fleet)[0];
  await t.test("Accès, liens directs et commande bloquée", () => {
    assert.equal(
      allowed("missions", () => false),
      false,
    );
    assert.equal(
      allowed("missions", (key) => key === "missions.read"),
      true,
    );
    assert.equal(resolveRoute("#/missions/KT04818")[0], "missions");
    assert.equal(missionReference("#/missions/KT04818"), "KT04818");
    assert.equal(eligible(orders.find((o) => o.state === "blocked")), false);
    assert.equal(eligible({ ...one, ready: false }), false);
  });
  await t.test(
    "Sélection sans réservation et exclusion des positions non admissibles",
    () => {
      assert.equal(available(orders, fleet).length, 8);
      assert.equal(first.name, "David Banza");
      for (const patch of [
        { zone: "hors zone" },
        { gpsMinutes: 6 },
        { distanceKm: 11 },
        { verified: false },
      ])
        assert.equal(
          candidates(one, orders, [{ ...first, ...patch }]).length,
          0,
        );
      assert.equal(one.mission, undefined);
    },
  );
  await t.test(
    "Confirmation unique, sans libération de fonds ni acceptation automatique",
    () => {
      const request = { reference: one.reference, riderId: first.id };
      const held = one.held;
      assert.equal(assign(orders, fleet, request), true);
      assert.equal(one.mission.status, "assigned");
      assert.equal(one.held, held);
      assert.equal(one.state, "escrow");
      assert.equal(assign(orders, fleet, request), false);
      assert.equal(
        assign(orders, fleet, { ...request, reference: two.reference }),
        false,
      );
      assert.equal(available(orders, fleet).length, 7);
      assert.equal(eligible(one), false);
    },
  );
});
