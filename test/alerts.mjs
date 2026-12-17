import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Alertes et surveillance", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const load = (name) => vite.ssrLoadModule("/src/" + name + ".ts");
  const { allowed, resolveRoute } = await load("app/navigation/routes");
  const { sample } = await load("features/alerts/model/demo");
  const { filter, metrics, assign, close, historyRows, state, conditions } =
    await load("features/alerts/model/incidents");
  const day = "2026-12-17",
    stamp = { actor: "Agent", at: day + "T11:00:00Z" };
  const assignment = {
    note: "Vérifier le journal",
    team: "Équipe confiance",
    category: "Sécurité livraison",
    priority: "Critique",
  };
  const resolution = {
    verified: true,
    proof: "Compte rendu",
    impact: "Aucun mouvement",
    reason: "Contrôle documenté",
  };
  await t.test("Accès et liens directs", () => {
    assert.equal(
      allowed("alertes", () => false),
      false,
    );
    assert.equal(
      allowed("alertes", (p) => p === "alerts.read"),
      false,
    );
    assert.equal(allowed("alertes", p => ["alerts.read","missions.read"].includes(p)), true);
    assert.equal(allowed("alertes", p => ["alerts.read","reconciliation.read"].includes(p)), true);
    for (const v of [
      "AL-001",
      "AL-001/cloture",
      "reseaux",
      "journal",
      "AL-003?from=reseaux",
    ])
      assert.equal(resolveRoute("#/alertes/" + v)?.[0], "alertes");
    assert.equal(resolveRoute("#/alertes/AL-001/annuler"), undefined);
  });
  await t.test("Références, priorités, dates et filtres", async () => {
    const rows = sample(day);
    assert.deepEqual(metrics(rows), {
      open: 6,
      critical: 3,
      otp: 1,
      networks: 2,
    });
    assert.equal(
      filter(rows, day, "epuises", "Critique", "1", "critical")[0].id,
      "AL-001",
    );
    assert.equal(filter(rows, day, "", "", "", "networks").length, 2);
    assert.equal(filter(rows, day, "", "", "1", "producers").length, 1);
    const { demoOrders } = await load("shared/orders/demo");
    const o = demoOrders(day).find((x) => x.reference === "KT04818");
    assert.equal(rows[0].reference, o.reference + " · " + o.commune);
  });
  await t.test("Qualification et équipe obligatoires", () => {
    const [i] = sample(day);
    for (const patch of [
      { note: " " },
      { team: "Inconnue" },
      { priority: "" },
      { category: "" },
    ])
      assert.equal(assign(i, { ...assignment, ...patch }, stamp), false);
    assert.equal(close(i, resolution, stamp), false);
    assert.equal(state(i), "À qualifier");
  });
  await t.test(
    "Une preuve, un impact, un motif et une validation sont nécessaires",
    () => {
      const [i] = sample(day);
      assert.ok(assign(i, assignment, stamp));
      for (const patch of [
        { proof: " " },
        { impact: "" },
        { reason: "  " },
        { verified: false },
        { proof: "a".repeat(1001) },
      ]) {
        const r = { ...resolution, ...patch };
        assert.ok(conditions(i, r).some((c) => !c.ok));
        assert.equal(close(i, r, stamp), false);
      }
      assert.equal(state(i), "En traitement");
    },
  );
  await t.test("Clôture unique, historique et indicateurs cohérents", () => {
    const rows = sample(day),
      i = rows[0];
    assign(i, assignment, stamp);
    assign(i, { ...assignment, team: "Équipe technique" }, stamp);
    assert.equal(i.team, "Équipe technique");
    assert.ok(close(i, resolution, { ...stamp, at: day + "T12:00:00Z" }));
    assert.equal(close(i, resolution, stamp), false);
    assert.equal(assign(i, assignment, stamp), false);
    assert.equal(state(i), "Clôturée");
    assert.deepEqual(metrics(rows), {
      open: 5,
      critical: 2,
      otp: 0,
      networks: 2,
    });
    assert.equal(
      filter(rows, day, "", "", "", "closed")[0].resolution.proof,
      resolution.proof,
    );
    const events = historyRows(rows);
    assert.equal(events.length, 3);
    assert.equal(events[0].detail, resolution.reason);
    assert.equal(events[0].actor, stamp.actor);
  });
});
