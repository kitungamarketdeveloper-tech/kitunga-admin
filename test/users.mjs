import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Utilisateurs et vérifications", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const load = (path) => vite.ssrLoadModule("/src/" + path + ".ts");
  const { accounts } = await load("features/users/model/demo");
  const { profile, permitted, register, initial } = await load(
    "features/users/model/accounts",
  );
  const { record, decisions, isSuspended, validReason } = await load(
    "shared/accounts/decisions",
  );
  const { endSession, expireSession } = await load("shared/session/session");
  const { allowed, resolveRoute, profileId } = await load(
    "app/navigation/routes",
  );
  const all = accounts.map((a) => profile(a, []));
  const action = {
    account: "P2",
    actor: "Admin",
    reason: "   Attestation manquante  ",
    at: "2026-12-17T12:00:00Z",
    kind: "request",
  };
  await t.test("Recherche normalisée, filtres combinés et pagination", () => {
    const find = (patch) => register(all, { ...initial, ...patch });
    assert.equal(find({ query: "grace" }).rows[0].name, "Grâce");
    assert.equal(find({ query: "0893456789" }).rows[0].id, "P2");
    assert.equal(
      find({
        query: "#P2",
        role: "producer",
        commune: "Ngaliema",
        status: "initial",
      }).count,
      1,
    );
    assert.equal(find({ query: "P2", role: "buyer" }).count, 0);
    assert.equal(find({ page: 2 }).rows[0].role, "wholesale");
  });
  await t.test("Accès direct et permissions indépendantes", () => {
    assert.equal(resolveRoute("#/utilisateurs/P2")[0], "utilisateurs");
    assert.equal(profileId("#/utilisateurs/P2/foo"), undefined);
    assert.equal(
      allowed("utilisateurs", () => false),
      false,
    );
    const read = (p) => p === "users.read";
    assert.equal(permitted(all[1], "suspend", read), false);
    assert.equal(permitted(all[1], "request", read), false);
    assert.equal(
      permitted(all[1], "request", (p) => read(p) || p === "kyc.review"),
      true,
    );
    assert.equal(
      permitted(all[3], "request", () => true),
      false,
    );
    assert.equal(
      permitted(all[3], "suspend", (p) => read(p) || p === "users.manage"),
      true,
    );
  });
  await t.test("Validation du motif et rejet des doublons", () => {
    for (const text of ["", "    ", " 1234   ", "a".repeat(501)])
      assert.equal(validReason(text), false);
    assert.equal(validReason("a".repeat(500)), true);
    assert.equal(
      decisions.reducer([], record({ ...action, reason: "  " })).length,
      0,
    );
    const first = decisions.reducer([], record(action));
    assert.equal(first[0].reason, "Attestation manquante");
    assert.equal(profile(accounts[1], first).check, "requested");
    assert.equal(decisions.reducer(first, record(action)).length, 1);
    const suspended = decisions.reducer(
      first,
      record({ ...action, kind: "suspend" }),
    );
    assert.equal(profile(accounts[1], suspended).status, "suspended");
    assert.equal(
      permitted(profile(accounts[1], suspended), "suspend", () => true),
      false,
    );
    assert.equal(decisions.reducer(suspended, record(action)).length, 2);
    assert.deepEqual(decisions.reducer(suspended, endSession("")), []);
    assert.deepEqual(decisions.reducer(suspended, expireSession()), []);
  });
  await t.test(
    "Livreur suspendu exclu des nouvelles affectations",
    async () => {
      const { demoOrders } = await load("shared/orders/demo");
      const { fleet } = await load("features/missions/model/fleet");
      const { assign } = await load("features/missions/model/dispatch");
      const orders = demoOrders("2026-12-17");
      const events = decisions.reducer(
        [],
        record({ ...action, account: "R3", kind: "suspend" }),
      );
      const pool = fleet.filter((r) => !isSuspended(events, r.id));
      assert.equal(
        assign(orders, pool, { reference: "KT04820", riderId: "R3" }),
        false,
      );
      assert.equal(
        orders.find((o) => o.reference === "KT04819").mission.riderId,
        "R3",
      );
    },
  );
});
