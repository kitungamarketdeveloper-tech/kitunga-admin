import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
test("Audit et sécurité", async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const load = (name) => vite.ssrLoadModule("/src/" + name + ".ts");
  const { allowed, resolveRoute } = await load("app/navigation/routes");
  const { revokeMode, validRevocationReason } = await load("features/security/model/types");
  assert.equal(validRevocationReason("   "),false);
  assert.equal(validRevocationReason("  Motif valide  "),true);
  assert.equal(validRevocationReason("a".repeat(501)),false);
  const { filters, actor, target, reason, stamp } = await load(
    "features/security/model/audit",
  );
  await t.test("Accès direct aux événements et droits distincts", () => {
    assert.equal(
      resolveRoute("#/audit/01234567-abcd-4000-8000-123456789abc")[0],
      "audit",
    );
    assert.equal(resolveRoute("#/audit/invalide"), undefined);
    const read = (k) => k === "audit.read";
    assert.ok(allowed("audit", read));
    assert.ok(!allowed("roles", read));
    assert.ok(!allowed("sessions", (k) => k === "sessions.read"));
    assert.ok(!allowed("audit", (k) => k === "users.read"));
  });
  await t.test("Révocation personnelle et administrative", () => {
    const rights = { userId: "a", superAdmin: false, can: () => true };
    const row = { userId: "b", status: "ACTIVE" };
    assert.equal(revokeMode(row, rights), null);
    assert.equal(revokeMode({ ...row, userId: "a" }, rights), "personal");
    assert.equal(
      revokeMode(row, { ...rights, superAdmin: true }),
      "administrative",
    );
    assert.equal(
      revokeMode(row, { ...rights, superAdmin: true, can: () => false }),
      null,
    );
    for (const status of ["EXPIRED", "REVOKED"])
      assert.equal(revokeMode({ ...row, current: true, status }, rights), null);
  });
  await t.test("Période inclusive et détails absents", () => {
    assert.deepEqual(filters("2026-01-01", 7, " Paul ", "", 2), {
      from: "2025-12-26",
      to: "2026-01-01",
      term: "Paul",
      category: undefined,
      page: 2,
      limit: 20,
    });
    assert.equal(actor({ actorId: "a" }), "a");
    assert.equal(target({ details: { requestId: "req" } }), "req");
    assert.equal(reason({ details: {} }), "Motif non fourni");
    assert.equal(stamp(null), "Non renseigné");
  });
});
